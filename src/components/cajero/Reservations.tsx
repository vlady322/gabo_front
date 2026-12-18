import { useEffect, useState } from 'react';
import { Check, RefreshCw, X } from 'lucide-react';
import {
  fetchReservations,
  updateReservation,
  type Reserva,
} from '../../services/reservationsService';

export default function Reservations() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReservations = async () => {
    setLoading(true);
    try {
      const data = await fetchReservations();
      setReservas(data);
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : 'Error al cargar reservas',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
  }, []);

  const cambiarEstado = async (id: number, estado: string) => {
    try {
      const updated = await updateReservation(id, { estado });
      setReservas((prev) =>
        prev.map((r) => (r.id_reserva === id ? updated : r)),
      );
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : 'No se pudo actualizar la reserva',
      );
    }
  };

  return (
    <div className="table-container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '15px',
        }}
      >
        <h3>Reservas Registradas</h3>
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
          onClick={loadReservations}
        >
          <RefreshCw size={15} /> Actualizar
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-light)' }}>Cargando reservas...</p>
      ) : reservas.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#999', padding: '20px' }}>
          No hay reservas registradas.
        </p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Teléfono</th>
              <th>Personas</th>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Estado</th>
              <th>Pedido / Notas</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {reservas.map((r) => {
              const statusLower = r.estado.toLowerCase();
              const isPendiente = statusLower === 'pendiente';

              return (
                <tr key={r.id_reserva}>
                  <td>#{r.id_reserva}</td>
                  <td>
                    <strong>{r.nombre_cliente}</strong>
                  </td>
                  <td>{r.telefono}</td>
                  <td>{r.cantidad_personas} pers.</td>
                  <td>{r.fecha_reserva}</td>
                  <td>{r.hora_reserva.slice(0, 5)}</td>
                  <td>
                    <span
                      className={`badge ${isPendiente ? 'badge-pendiente' : 'badge-listo'}`}
                      style={{ textTransform: 'capitalize' }}
                    >
                      {r.estado}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.82rem' }}>
                    {r.pedido_id ? (
                      <span
                        style={{ color: 'var(--accent)', fontWeight: 'bold' }}
                      >
                        Pedido #{r.pedido_id}
                      </span>
                    ) : r.notas ? (
                      <span style={{ color: '#555' }}>"{r.notas}"</span>
                    ) : (
                      <span style={{ color: '#aaa' }}>Ninguno</span>
                    )}
                  </td>
                  <td>
                    {isPendiente ? (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="btn-icon"
                          title="Confirmar"
                          onClick={() =>
                            cambiarEstado(r.id_reserva, 'confirmada')
                          }
                          style={{ color: '#16a34a' }}
                        >
                          <Check size={18} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon"
                          title="Cancelar"
                          onClick={() =>
                            cambiarEstado(r.id_reserva, 'cancelada')
                          }
                          style={{ color: '#d32f2f' }}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    ) : (
                      <span style={{ color: '#aaa', fontSize: '0.8rem' }}>
                        —
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}