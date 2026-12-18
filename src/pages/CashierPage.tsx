import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  ListOrdered,
  CalendarCheck,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import GaboIcon from '../assets/Gemini_Generated_Image_gxbm02gxbm02gxbm.jpg';
import NewOrder from '../components/cajero/NewOrder';
import ActiveOrders from '../components/cajero/ActiveOrders';
import Reservations from '../components/cajero/Reservations';
import '../estilos/Cashier.css';
import { useAuth } from '../context/AuthContext';

export default function CashierPage() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'pos' | 'orders' | 'reservations'>('pos');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const selectTab = (tab: 'pos' | 'orders' | 'reservations') => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="cashier-layout">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <img src={GaboIcon} alt="Gabo" />
            <h2>Gabo POS</h2>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <nav className="sidebar-menu">
          <div
            className={`menu-item ${activeTab === 'pos' ? 'active' : ''}`}
            onClick={() => selectTab('pos')}
          >
            <ShoppingCart size={20} />
            <span>Nuevo Pedido</span>
          </div>
          <div
            className={`menu-item ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => selectTab('orders')}
          >
            <ListOrdered size={20} />
            <span>Pedidos Activos</span>
          </div>
          <div
            className={`menu-item ${activeTab === 'reservations' ? 'active' : ''}`}
            onClick={() => selectTab('reservations')}
          >
            <CalendarCheck size={20} />
            <span>Reservas</span>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div
            className="menu-item"
            style={{ color: 'var(--white)' }}
            onClick={handleLogout}
          >
            <LogOut size={20} /> <span>Cerrar Sesión</span>
          </div>
          <p style={{ marginTop: '10px' }}>Usuario: {usuario?.username}</p>
          <p style={{ textTransform: 'capitalize' }}>Rol: {usuario?.rol}</p>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Abrir menú"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>
            <h2>
              {activeTab === 'pos' && 'Punto de Venta'}
              {activeTab === 'orders' && 'Pedidos Activos'}
              {activeTab === 'reservations' && 'Gestión de Reservas'}
            </h2>
          </div>

          <div className="topbar-right">
            <span
              className="topbar-date"
              style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}
            >
              Fecha: {new Date().toLocaleDateString()}
            </span>
            <button
              type="button"
              className="topbar-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </header>

        <div className="content-area">
          {activeTab === 'pos' && <NewOrder />}
          {activeTab === 'orders' && <ActiveOrders />}
          {activeTab === 'reservations' && <Reservations />}
        </div>
      </main>
    </div>
  );
}