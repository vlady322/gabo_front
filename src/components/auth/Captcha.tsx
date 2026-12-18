import { useState, useCallback } from 'react';
import { RefreshCw, Check, ShieldCheck } from 'lucide-react';

interface Props {
  onValidate: (valid: boolean) => void;
}

type CategoryId =
  | 'semaforo'
  | 'auto'
  | 'bicicleta'
  | 'arbol'
  | 'cafe'
  | 'hamburguesa';

interface TileData {
  id: string;
  category: CategoryId;
  bg: string;
  accent: string;
  variant: number;
}

interface Challenge {
  targetCategory: CategoryId;
  targetLabel: string;
  tiles: TileData[];
}

const CATEGORY_LABELS: Record<CategoryId, string> = {
  semaforo: 'semáforos',
  auto: 'autos',
  bicicleta: 'bicicletas',
  arbol: 'árboles',
  cafe: 'tazas de café',
  hamburguesa: 'hamburguesas',
};

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS) as CategoryId[];

const TILE_POOL: TileData[] = [
  // Semáforos
  { id: 'sem-1', category: 'semaforo', bg: '#dbeafe', accent: '#ef4444', variant: 0 },
  { id: 'sem-2', category: 'semaforo', bg: '#e0f2fe', accent: '#eab308', variant: 1 },
  { id: 'sem-3', category: 'semaforo', bg: '#f1f5f9', accent: '#22c55e', variant: 2 },
  { id: 'sem-4', category: 'semaforo', bg: '#ede9fe', accent: '#ef4444', variant: 3 },
  // Autos
  { id: 'aut-1', category: 'auto', bg: '#e2e8f0', accent: '#dc2626', variant: 0 },
  { id: 'aut-2', category: 'auto', bg: '#dbeafe', accent: '#2563eb', variant: 1 },
  { id: 'aut-3', category: 'auto', bg: '#fef3c7', accent: '#d97706', variant: 2 },
  { id: 'aut-4', category: 'auto', bg: '#dcfce7', accent: '#16a34a', variant: 3 },
  // Bicicletas
  { id: 'bic-1', category: 'bicicleta', bg: '#ecfeff', accent: '#0284c7', variant: 0 },
  { id: 'bic-2', category: 'bicicleta', bg: '#fef9c3', accent: '#ea580c', variant: 1 },
  { id: 'bic-3', category: 'bicicleta', bg: '#f0fdf4', accent: '#15803d', variant: 2 },
  { id: 'bic-4', category: 'bicicleta', bg: '#fae8ff', accent: '#9333ea', variant: 3 },
  // Árboles
  { id: 'arb-1', category: 'arbol', bg: '#e0f2fe', accent: '#16a34a', variant: 0 },
  { id: 'arb-2', category: 'arbol', bg: '#fef3c7', accent: '#15803d', variant: 1 },
  { id: 'arb-3', category: 'arbol', bg: '#dcfce7', accent: '#22c55e', variant: 2 },
  { id: 'arb-4', category: 'arbol', bg: '#dbeafe', accent: '#059669', variant: 3 },
  // Tazas de café
  { id: 'caf-1', category: 'cafe', bg: '#fef3c7', accent: '#78350f', variant: 0 },
  { id: 'caf-2', category: 'cafe', bg: '#ffedd5', accent: '#9a3412', variant: 1 },
  { id: 'caf-3', category: 'cafe', bg: '#f3e8ff', accent: '#581c87', variant: 2 },
  { id: 'caf-4', category: 'cafe', bg: '#e0f2fe', accent: '#1e3a8a', variant: 3 },
  // Hamburguesas
  { id: 'ham-1', category: 'hamburguesa', bg: '#fff7ed', accent: '#d97706', variant: 0 },
  { id: 'ham-2', category: 'hamburguesa', bg: '#fef2f2', accent: '#b45309', variant: 1 },
  { id: 'ham-3', category: 'hamburguesa', bg: '#fefce8', accent: '#ca8a04', variant: 2 },
  { id: 'ham-4', category: 'hamburguesa', bg: '#f0fdf4', accent: '#ea580c', variant: 3 },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeChallenge(): Challenge {
  const targetCategory =
    ALL_CATEGORIES[Math.floor(Math.random() * ALL_CATEGORIES.length)];
  const targetCount = Math.random() < 0.5 ? 3 : 4;

  const targets = shuffle(
    TILE_POOL.filter((t) => t.category === targetCategory),
  ).slice(0, targetCount);

  const distractors = shuffle(
    TILE_POOL.filter((t) => t.category !== targetCategory),
  ).slice(0, 9 - targetCount);

  return {
    targetCategory,
    targetLabel: CATEGORY_LABELS[targetCategory],
    tiles: shuffle([...targets, ...distractors]),
  };
}

function TileScene({ tile }: { tile: TileData }) {
  const shiftX = (tile.variant % 2 === 0 ? -1 : 1) * (tile.variant * 2);

  return (
    <svg
      viewBox="0 0 120 120"
      className="captcha-tile-svg"
      aria-hidden="true"
    >
      <rect width="120" height="120" fill={tile.bg} />
      {/* Suelo / horizonte */}
      <rect x="0" y="88" width="120" height="32" fill="rgba(15, 23, 42, 0.09)" />

      {tile.category === 'semaforo' && (
        <g transform={`translate(${shiftX}, 0)`}>
          <rect x="56" y="76" width="8" height="44" fill="#475569" />
          <rect x="42" y="18" width="36" height="62" rx="8" fill="#1e293b" />
          <circle
            cx="60"
            cy="32"
            r="7"
            fill={tile.variant === 0 || tile.variant === 3 ? '#ef4444' : '#475569'}
          />
          <circle
            cx="60"
            cy="49"
            r="7"
            fill={tile.variant === 1 ? '#facc15' : '#475569'}
          />
          <circle
            cx="60"
            cy="66"
            r="7"
            fill={tile.variant === 2 ? '#22c55e' : '#475569'}
          />
        </g>
      )}

      {tile.category === 'auto' && (
        <g transform={`translate(${shiftX}, 4)`}>
          <path
            d="M20 72 L30 48 Q34 42 42 42 L76 42 Q84 42 89 49 L98 62 L104 65 L104 82 L18 82 Z"
            fill={tile.accent}
          />
          <path
            d="M36 48 L56 48 L56 62 L30 62 Z M62 48 L80 48 L88 62 L62 62 Z"
            fill="#e0f2fe"
          />
          <circle cx="36" cy="82" r="11" fill="#1e293b" />
          <circle cx="36" cy="82" r="5" fill="#cbd5e1" />
          <circle cx="84" cy="82" r="11" fill="#1e293b" />
          <circle cx="84" cy="82" r="5" fill="#cbd5e1" />
          <rect x="97" y="67" width="6" height="5" rx="2" fill="#fde047" />
        </g>
      )}

      {tile.category === 'bicicleta' && (
        <g transform={`translate(${shiftX}, 2)`}>
          <circle
            cx="34"
            cy="78"
            r="16"
            fill="none"
            stroke="#1e293b"
            strokeWidth="4"
          />
          <circle
            cx="86"
            cy="78"
            r="16"
            fill="none"
            stroke="#1e293b"
            strokeWidth="4"
          />
          <path
            d="M34 78 L54 54 L80 54 L86 78 M54 54 L60 78 L34 78 M60 78 L80 54"
            fill="none"
            stroke={tile.accent}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M48 48 L60 48 M76 44 L86 44 L80 54"
            fill="none"
            stroke="#334155"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      )}

      {tile.category === 'arbol' && (
        <g transform={`translate(${shiftX}, 0)`}>
          <rect x="53" y="68" width="14" height="32" rx="3" fill="#78350f" />
          {tile.variant % 2 === 0 ? (
            <>
              <circle cx="60" cy="44" r="24" fill={tile.accent} />
              <circle cx="43" cy="54" r="16" fill={tile.accent} />
              <circle cx="77" cy="54" r="16" fill={tile.accent} />
            </>
          ) : (
            <>
              <polygon points="60,18 32,56 88,56" fill={tile.accent} />
              <polygon points="60,34 26,74 94,74" fill={tile.accent} />
            </>
          )}
        </g>
      )}

      {tile.category === 'cafe' && (
        <g transform={`translate(${shiftX}, 2)`}>
          <path
            d="M46 34 Q42 26 48 20 M60 32 Q56 24 62 18 M74 34 Q70 26 76 20"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M34 44 L82 44 L76 82 Q75 88 68 88 L48 88 Q41 88 40 82 Z"
            fill={tile.accent}
          />
          <path
            d="M81 52 Q96 52 96 64 Q96 76 78 76"
            fill="none"
            stroke={tile.accent}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <ellipse cx="58" cy="91" rx="30" ry="5" fill="#cbd5e1" />
        </g>
      )}

      {tile.category === 'hamburguesa' && (
        <g transform={`translate(${shiftX}, 4)`}>
          <path
            d="M24 54 Q24 28 60 28 Q96 28 96 54 Z"
            fill={tile.accent}
          />
          <circle cx="46" cy="40" r="2" fill="#fef3c7" />
          <circle cx="62" cy="36" r="2" fill="#fef3c7" />
          <circle cx="75" cy="42" r="2" fill="#fef3c7" />
          <path
            d="M22 57 Q32 52 42 57 T62 57 T82 57 T98 57"
            fill="none"
            stroke="#22c55e"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="24" y="62" width="72" height="12" rx="5" fill="#7c2d12" />
          <polygon points="34,62 60,72 86,62" fill="#facc15" />
          <rect x="25" y="75" width="70" height="12" rx="6" fill={tile.accent} />
        </g>
      )}
    </svg>
  );
}

export default function Captcha({ onValidate }: Props) {
  const [challenge, setChallenge] = useState<Challenge>(makeChallenge);
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);
  const [verified, setVerified] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const regenerate = useCallback(() => {
    setChallenge(makeChallenge());
    setSelected([]);
    setVerified(false);
    setErrorMsg('');
    onValidate(false);
  }, [onValidate]);

  const handleBoxClick = () => {
    if (verified) return;
    setErrorMsg('');
    setIsOpen((prev) => !prev);
  };

  const toggleTile = (index: number) => {
    setErrorMsg('');
    setSelected((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index],
    );
  };

  const handleVerify = () => {
    if (selected.length === 0) {
      setErrorMsg('Selecciona al menos una imagen.');
      return;
    }

    const expectedIndices = challenge.tiles
      .map((tile, idx) => (tile.category === challenge.targetCategory ? idx : -1))
      .filter((idx) => idx !== -1);

    const isCorrect =
      selected.length === expectedIndices.length &&
      expectedIndices.every((idx) => selected.includes(idx));

    if (isCorrect) {
      setVerified(true);
      setIsOpen(false);
      setErrorMsg('');
      onValidate(true);
    } else {
      setErrorMsg('Selección incorrecta. Intenta con un nuevo desafío.');
      setChallenge(makeChallenge());
      setSelected([]);
      setVerified(false);
      onValidate(false);
    }
  };

  return (
    <div className="captcha-modern">
      {/* Casilla estilo "No soy un robot" */}
      <div
        className={`captcha-widget ${verified ? 'verified' : ''}`}
        onClick={handleBoxClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleBoxClick();
          }
        }}
      >
        <div className="captcha-widget-left">
          <div className={`captcha-checkbox ${verified ? 'checked' : ''}`}>
            {verified && <Check size={18} strokeWidth={3} />}
          </div>
          <span className="captcha-widget-label">
            {verified ? 'Verificación completada' : 'No soy un robot'}
          </span>
        </div>

        <div className="captcha-widget-brand">
          <ShieldCheck size={22} />
          <span>CAPTCHA</span>
        </div>
      </div>

      {/* Panel desplegable 3x3 de selección de imágenes */}
      {isOpen && !verified && (
        <div className="captcha-challenge-box">
          <div className="captcha-challenge-header">
            <span>Selecciona todas las imágenes con</span>
            <strong>{challenge.targetLabel}</strong>
          </div>

          <div className="captcha-grid">
            {challenge.tiles.map((tile, idx) => {
              const isSelected = selected.includes(idx);
              return (
                <button
                  key={`${tile.id}-${idx}`}
                  type="button"
                  className={`captcha-tile ${isSelected ? 'selected' : ''}`}
                  onClick={() => toggleTile(idx)}
                  aria-pressed={isSelected}
                >
                  <TileScene tile={tile} />
                  {isSelected && (
                    <span className="captcha-tile-check">
                      <Check size={14} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {errorMsg && <p className="captcha-challenge-error">{errorMsg}</p>}

          <div className="captcha-challenge-footer">
            <button
              type="button"
              className="captcha-icon-btn"
              onClick={regenerate}
              title="Cargar nuevas imágenes"
            >
              <RefreshCw size={18} />
            </button>

            <button
              type="button"
              className="captcha-verify-btn"
              onClick={handleVerify}
            >
              Verificar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}