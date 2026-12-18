import {
  getPasswordStrength,
  type StrengthLevel,
} from '../../services/cryptoService';

const LABEL: Record<StrengthLevel, string> = {
  debil: 'débil',
  intermedio: 'intermedio',
  fuerte: 'fuerte',
};

export default function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const { level, score, feedback } = getPasswordStrength(password);
  const percent = Math.round((score / 6) * 100);

  return (
    <div className="password-strength">
      <div className="strength-bar">
        <div
          className={`strength-fill strength-${level}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className={`strength-label strength-label-${level}`}>
        Contraseña {LABEL[level]}
      </p>
      {feedback.length > 0 && (
        <ul className="strength-feedback">
          {feedback.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>
      )}
    </div>
  );
}