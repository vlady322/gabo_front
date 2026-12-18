import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  ListOrdered,
  CalendarCheck,
  Users,
  Package,
  LogOut,
  ClipboardList,
  UtensilsCrossed,
  BarChart3,
  Activity,
  Menu,
  X,
} from 'lucide-react';
import GaboIcon from '../assets/Gemini_Generated_Image_gxbm02gxbm02gxbm.jpg';

import NewOrder from '../components/cajero/NewOrder';
import ActiveOrders from '../components/cajero/ActiveOrders';
import Reservations from '../components/cajero/Reservations';
import Employees from '../components/gerente/Employees';
import Supplies from '../components/gerente/Supplies';
import Attendance from '../components/gerente/Attendance';
import Products from '../components/gerente/Products';
import SystemLogs from '../components/gerente/SystemLogs';
import Reports from '../components/gerente/Reports';
import { useAuth } from '../context/AuthContext';
import '../estilos/Cashier.css';
import '../estilos/Manager.css';

type Tab =
  | 'pos'
  | 'orders'
  | 'reservations'
  | 'employees'
  | 'supplies'
  | 'attendance'
  | 'products'
  | 'logs'
  | 'reports';

export default function ManagerPage() {
  const [activeTab, setActiveTab] = useState<Tab>('pos');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const selectTab = (tab: Tab) => {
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
            <h2>Gabo Admin</h2>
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
          <div className="menu-category">Operaciones</div>
          <div
            className={`menu-item ${activeTab === 'pos' ? 'active' : ''}`}
            onClick={() => selectTab('pos')}
          >
            <ShoppingCart size={20} /> <span>Nuevo Pedido</span>
          </div>
          <div
            className={`menu-item ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => selectTab('orders')}
          >
            <ListOrdered size={20} /> <span>Pedidos Activos</span>
          </div>
          <div
            className={`menu-item ${activeTab === 'reservations' ? 'active' : ''}`}
            onClick={() => selectTab('reservations')}
          >
            <CalendarCheck size={20} /> <span>Reservas</span>
          </div>

          <div className="menu-category">Gestión</div>
          <div
            className={`menu-item ${activeTab === 'employees' ? 'active' : ''}`}
            onClick={() => selectTab('employees')}
          >
            <Users size={20} /> <span>Empleados</span>
          </div>
          <div
            className={`menu-item ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => selectTab('attendance')}
          >
            <ClipboardList size={20} /> <span>Asistencia</span>
          </div>
          <div
            className={`menu-item ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => selectTab('products')}
          >
            <UtensilsCrossed size={20} /> <span>Productos</span>
          </div>
          <div
            className={`menu-item ${activeTab === 'supplies' ? 'active' : ''}`}
            onClick={() => selectTab('supplies')}
          >
            <Package size={20} /> <span>Suministros</span>
          </div>

          <div className="menu-category">Análisis</div>
          <div
            className={`menu-item ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => selectTab('reports')}
          >
            <BarChart3 size={20} /> <span>Reportes</span>
          </div>
          <div
            className={`menu-item ${activeTab === 'logs' ? 'active' : ''}`}
            onClick={() => selectTab('logs')}
          >
            <Activity size={20} /> <span>Logs</span>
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
            <h2 style={{ textTransform: 'capitalize' }}>
              {activeTab === 'pos' && 'Punto de Venta'}
              {activeTab === 'orders' && 'Pedidos Activos'}
              {activeTab === 'reservations' && 'Gestión de Reservas'}
              {activeTab === 'employees' && 'Gestión de Empleados'}
              {activeTab === 'attendance' && 'Control de Asistencia'}
              {activeTab === 'products' && 'Gestión de Productos'}
              {activeTab === 'supplies' && 'Registro de Suministros'}
              {activeTab === 'reports' && 'Dashboard de Reportes'}
              {activeTab === 'logs' && 'Registro de Actividad'}
            </h2>
          </div>

          <div className="topbar-right">
            <span
              className="topbar-date"
              style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}
            >
              {new Date().toLocaleDateString('es-ES', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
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
          {activeTab === 'employees' && <Employees />}
          {activeTab === 'attendance' && <Attendance />}
          {activeTab === 'products' && <Products />}
          {activeTab === 'supplies' && <Supplies />}
          {activeTab === 'reports' && <Reports />}
          {activeTab === 'logs' && <SystemLogs />}
        </div>
      </main>
    </div>
  );
}