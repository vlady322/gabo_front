import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { fetchLogs } from '../../services/logService';
import type { SystemLog } from '../../types/auth';

export default function SystemLogs() {
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [tipoFiltro, setTipoFiltro] = useState('');
  const [loading, setLoading] = useState(true);

  const loadLogs = async (tipo?: string) => {
    setLoading(true);
    try {
      const data = await fetchLogs(tipo || undefined);
      setLogs(data);
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : 'Error al cargar los logs',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs(tipoFiltro);
  }, [tipoFiltro]);

  const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('es-BO');
  };

  return (
    <div className="table-container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <h3>Registro de Actividad del Sistema</h3>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <select
            value={tipoFiltro}
            onChange={(e) => setTipoFiltro(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #ddd',
            }}
          >
            <option value="">Todos los módulos</option>
            <option value="auth">Autenticación</option>
            <option value="pedidos">Pedidos</option>
            <option value="productos">Productos</option>
            <option value="categorias">Categorías</option>
            <option value="reservas">Reservas</option>
            <option value="usuarios">Usuarios</option>
            <option value="asistencia">Asistencia</option>
            <option value="suministros">Suministros</option>
            <option value="gastos">Gastos</option>
          </select>
          <button
            type="button"
            className="btn"
            style={{
              padding: '8px 14px',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
            onClick={() => loadLogs(tipoFiltro)}
          >
            <RefreshCw size={15} /> Actualizar
          </button>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-light)' }}>Cargando registros...</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Fecha y Hora</th>
              <th>Usuario</th>
              <th>Módulo / Tipo</th>
              <th>Acción Realizada</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: '#999' }}>
                  No hay eventos registrados.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id_log}>
                  <td>#{log.id_log}</td>
                  <td>{formatDateTime(log.fecha_hora)}</td>
                  <td>
                    <strong>
                      {log.usuario?.username ?? `Usuario #${log.id_user}`}
                    </strong>
                  </td>
                  <td>
                    <span
                      className={`log-badge ${log.tipo === 'auth' ? 'log-login' : 'log-action'}`}
                      style={{ textTransform: 'capitalize' }}
                    >
                      {log.tipo}
                    </span>
                  </td>
                  <td>{log.accion}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}