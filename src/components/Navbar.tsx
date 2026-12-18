import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GaboIcon from '../assets/Gemini_Generated_Image_gxbm02gxbm02gxbm.jpg';

export default function Navbar() {
  const { usuario, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="nav-logo" onClick={closeMenu}>
          <img src={GaboIcon} alt="Gabo Logo" />
          Gabo
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Abrir menú"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

        <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <li><a href="#inicio" onClick={closeMenu}>Inicio</a></li>
          <li><a href="#menu" onClick={closeMenu}>Menú</a></li>
          <li><a href="#reservas" onClick={closeMenu}>Reservas</a></li>
          <li><a href="#ubicacion" onClick={closeMenu}>Ubicación</a></li>
          {usuario ? (
            <>
              <li>
                <Link
                  to={usuario.rol === 'admin' || usuario.rol === 'gerente' ? '/manager' : '/pos'}
                  className="nav-login-btn"
                  onClick={closeMenu}
                >
                  Ir al sistema
                </Link>
              </li>
              <li>
                <button
                  className="nav-logout-btn"
                  onClick={async () => {
                    closeMenu();
                    await logout();
                  }}
                >
                  Salir ({usuario.username})
                </button>
              </li>
            </>
          ) : (
            <li>
              <Link to="/login" className="nav-login-btn" onClick={closeMenu}>
                Iniciar Sesión
              </Link>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}