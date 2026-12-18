import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import { requestPasswordReset } from '../services/authService';
import GaboIcon from '../assets/Gemini_Generated_Image_gxbm02gxbm02gxbm.jpg';
import '../estilos/Auth.css';

export default function ForgotPasswordPage() {
  const [correo, setCorreo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!correo.trim()) {
      setError('Ingresa tu correo electrónico');
      return;
    }

    setLoading(true);
    try {
      const res = await requestPasswordReset(correo.trim());
      setSuccess(res.message);
      setCorreo('');
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'No se pudo enviar el correo',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <img src={GaboIcon} alt="Gabo" className="auth-logo" />
          <h1>Recuperar Contraseña</h1>
          <p>Te enviaremos un enlace a tu correo registrado</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="auth-field">
            <label>
              <Mail size={16} /> Correo Electrónico
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="ejemplo@correo.com"
              disabled={loading}
            />
          </div>

          {error && (
            <div className="auth-error">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {success && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 12px',
                borderRadius: '8px',
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                color: '#166534',
                fontSize: '0.88rem',
              }}
            >
              <CheckCircle2 size={18} /> <span>{success}</span>
            </div>
          )}

          <button type="submit" className="btn auth-submit" disabled={loading}>
            {loading ? 'Enviando enlace…' : 'Enviar enlace de recuperación'}
          </button>
        </form>

        <div className="auth-footer">
          <Link to="/login">← Volver a Iniciar Sesión</Link>
        </div>
      </div>
    </div>
  );
}