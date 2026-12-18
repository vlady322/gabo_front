import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { login, getLockStatus } from '../services/authService';
import Captcha from '../components/auth/Captcha';
import GaboIcon from '../assets/Gemini_Generated_Image_gxbm02gxbm02gxbm.jpg';
import '../estilos/Auth.css';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaValid, setCaptchaValid] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [lockRemaining, setLockRemaining] = useState(0);

  const { refresh } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (lockRemaining <= 0) return;
    const t = setInterval(
      () => setLockRemaining((prev) => Math.max(0, prev - 1)),
      1000,
    );
    return () => clearInterval(t);
  }, [lockRemaining]);

  useEffect(() => {
    if (!username.trim()) {
      setLockRemaining(0);
      return;
    }
    const st = getLockStatus(username.trim());
    setLockRemaining(st.locked ? st.remainingSeconds : 0);
  }, [username]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Ingresa usuario y contraseña');
      return;
    }
    if (!captchaValid) {
      setError('Resuelve el CAPTCHA correctamente');
      return;
    }
    if (lockRemaining > 0) {
      setError(`Cuenta bloqueada. Espera ${lockRemaining}s`);
      return;
    }

    setLoading(true);
    const result = await login(username, password);
    setLoading(false);

    if (!result.ok || !result.usuario) {
      setError(result.error || 'Error de autenticación');
      const st = getLockStatus(username.trim());
      if (st.locked) setLockRemaining(st.remainingSeconds);
      return;
    }

    refresh();

    const from = (location.state as { from?: { pathname?: string } })?.from
      ?.pathname;
    const rol = result.usuario.rol;
    const home = rol === 'admin' || rol === 'gerente' ? '/manager' : '/pos';
    navigate(from || home, { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <img src={GaboIcon} alt="Gabo" className="auth-logo" />
          <h1>Gabo Sistema</h1>
          <p>Ingresa tus credenciales para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="auth-field">
            <label>
              <User size={16} /> Usuario
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Tu nombre de usuario"
              autoComplete="username"
              disabled={loading}
            />
          </div>

          <div className="auth-field">
            <label>
              <Lock size={16} /> Contraseña
            </label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tu contraseña"
                autoComplete="current-password"
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                tabIndex={-1}
                onClick={() => setShowPassword((s) => !s)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <Captcha onValidate={setCaptchaValid} />

          {error && (
            <div className="auth-error">
              <AlertCircle size={16} /> {error}
            </div>
          )}
          {lockRemaining > 0 && (
            <div className="auth-lock">
              🔒 Cuenta bloqueada por intentos fallidos. Reintenta en{' '}
              {lockRemaining}s
            </div>
          )}

          <button
            type="submit"
            className="btn auth-submit"
            disabled={loading || lockRemaining > 0}
          >
            {loading ? 'Verificando…' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="auth-footer">
          <div className="auth-footer" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Link to="/forgot-password">¿Olvidaste tu contraseña?</Link>
            <Link to="/">← Volver al sitio</Link>
          </div>
          
        </div>
      </div>
    </div>
  );
}