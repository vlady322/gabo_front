const SALT = 'gabo-restaurante-salt-v1';

/** Hash PBKDF2-SHA256 (100k iteraciones). Nunca guarda la contraseña en claro. */
export async function hashPassword(password: string): Promise<string> {
  if (!window.crypto?.subtle) {
    // Fallback para contextos no seguros (solo dev sin HTTPS)
    return fallbackHash(password);
  }
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(SALT), iterations: 100_000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(bits))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return (await hashPassword(password)) === hash;
}

function fallbackHash(str: string): string {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return 'fallback_' + Math.abs(h).toString(16);
}

export type StrengthLevel = 'debil' | 'intermedio' | 'fuerte';

export interface StrengthResult {
  level: StrengthLevel;
  score: number;      // 0..6
  feedback: string[];
}

export function getPasswordStrength(password: string): StrengthResult {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) score++; else feedback.push('Mínimo 8 caracteres');
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password)) score++; else feedback.push('Incluye minúsculas');
  if (/[A-Z]/.test(password)) score++; else feedback.push('Incluye mayúsculas');
  if (/[0-9]/.test(password)) score++; else feedback.push('Incluye números');
  if (/[^a-zA-Z0-9]/.test(password)) score++; else feedback.push('Incluye símbolos');

  const level: StrengthLevel =
    score <= 2 ? 'debil' : score <= 4 ? 'intermedio' : 'fuerte';

  return { level, score, feedback };
}