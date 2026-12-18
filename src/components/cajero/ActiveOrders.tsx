import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  fetchOrders,
  updateOrderStatus,
  type Pedido,
} from '../../services/ordersService';

export default function ActiveOrders() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await fetchOrders({ hoy: true });
      setPedidos(data);
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : 'Error al cargar pedidos',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const cambiarEstado = async (id: number, nuevoEstado: string) => {
    try {
      const updated = await updateOrderStatus(id, nuevoEstado);
      setPedidos((prev) =>
        prev.map((p) => (p.pedido_id === id ? updated : p)),
      );
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : 'No se pudo actualizar el estado',
      );
    }
  };

  const formatHora = (iso: string) => {
    const date = new Date(iso);
    return Number.isNaN(date.getTime())
      ? iso
      : date.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' });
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
        <h3>Pedidos del Día</h3>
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
          onClick={loadOrders}
        >
          <RefreshCw size={15} /> Actualizar
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-light)' }}>Cargando pedidos...</p>
      ) : pedidos.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#999', padding: '20px' }}>
          No hay pedidos registrados hoy.
        </p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>N° Orden</th>
              <th>Cliente</th>
              <th>Detalle</th>
              <th>Tipo</th>
              <th>Pago</th>
              <th>Total</th>
              <th>Hora</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.map((p) => {
              const statusLower = p.estado.toLowerCase();
              const isPendiente = statusLower === 'pendiente';
              const isListo = statusLower === 'listo';

              return (
                <tr key={p.pedido_id}>
                  <td>
                    <strong>#{p.numero_orden_dia}</strong>
                  </td>
                  <td>{p.nombre_cliente}</td>
                  <td style={{ fontSize: '0.8rem', color: '#555' }}>
                    {p.detalles && p.detalles.length > 0
                      ? p.detalles
                          .map(
                            (d) =>
                              `${d.cantidad}x ${d.producto?.nombre ?? `Prod #${d.id_prod}`}`,
                          )
                          .join(', ')
                      : '-'}
                  </td>
                  <td>{p.tipo_entrega}</td>
                  <td>{p.metodo_pago}</td>
                  <td>Bs. {Number(p.total).toFixed(2)}</td>
                  <td>{formatHora(p.fecha_hora)}</td>
                  <td>
                    <span
                      className={`badge ${isPendiente ? 'badge-pendiente' : 'badge-listo'}`}
                      style={{ textTransform: 'capitalize' }}
                    >
                      {p.estado}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {isPendiente && (
                        <button
                          type="button"
                          className="btn"
                          style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                          onClick={() => cambiarEstado(p.pedido_id, 'listo')}
                        >
                          Marcar Listo
                        </button>
                      )}
                      {isListo && (
                        <button
                          type="button"
                          className="btn"
                          style={{
                            padding: '5px 10px',
                            fontSize: '0.8rem',
                            background: '#16a34a',
                          }}
                          onClick={() =>
                            cambiarEstado(p.pedido_id, 'entregado')
                          }
                        >
                          Entregado
                        </button>
                      )}
                    </div>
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