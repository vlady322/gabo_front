import { useEffect, useState } from 'react';
import { Check, X, Calendar } from 'lucide-react';
import {
  createAttendance,
  fetchAbsenceRequests,
  fetchAttendance,
  updateAbsenceRequest,
  updateAttendance,
  type SolicitudAusencia,
} from '../../services/attendanceService';
import { fetchUsers } from '../../services/authService';
import type { Usuario } from '../../types/auth';

type Status = 'presente' | 'tarde' | 'ausente' | '';

export default function Attendance() {
  const [empleados, setEmpleados] = useState<Usuario[]>([]);
  const [asistencias, setAsistencias] = useState<Record<number, Status>>({});
  const [existingIds, setExistingIds] = useState<Record<number, number>>({});
  const [fecha] = useState(new Date().toLocaleDateString('sv-SE'));
  const [solicitudes, setSolicitudes] = useState<SolicitudAusencia[]>([]);
  const [showSolicitudes, setShowSolicitudes] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [users, todayRecords, absences] = await Promise.all([
        fetchUsers(),
        fetchAttendance({ fecha }),
        fetchAbsenceRequests(),
      ]);

      setEmpleados(users);

      const statusMap: Record<number, Status> = {};
      const idMap: Record<number, number> = {};
      for (const rec of todayRecords) {
        statusMap[rec.id_user] = rec.estado as Status;
        idMap[rec.id_user] = rec.id_asistencia;
      }
      setAsistencias(statusMap);
      setExistingIds(idMap);
      setSolicitudes(absences);
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : 'Error al cargar asistencia',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [fecha]);

  const marcarAsistencia = (id: number, s: Status) =>
    setAsistencias((prev) => ({ ...prev, [id]: s }));

  const guardarAsistencia = async () => {
    const entries = Object.entries(asistencias).filter(
      ([, estado]) => estado !== '',
    );
    if (entries.length === 0) {
      alert('Marca al menos un estado de asistencia antes de guardar.');
      return;
    }

    setSaving(true);
    try {
      await Promise.all(
        entries.map(([idStr, estado]) => {
          const id_user = Number(idStr);
          const existingId = existingIds[id_user];
          if (existingId) {
            return updateAttendance(existingId, { estado });
          }
          return createAttendance({ id_user, fecha, estado });
        }),
      );
      await loadAll();
      alert(`Asistencia del día ${fecha} guardada correctamente.`);
    } catch (err: unknown) {
      alert(
        err instanceof Error
          ? err.message
          : 'Error al guardar la asistencia',
      );
    } finally {
      setSaving(false);
    }
  };

  const getNombre = (sol: SolicitudAusencia) => {
    if (sol.usuario) {
      return `${sol.usuario.nombre} ${sol.usuario.ap_pat}`;
    }
    const emp = empleados.find((e) => e.id_user === sol.id_user);
    return emp ? `${emp.nombre} ${emp.ap_pat}` : `Usuario #${sol.id_user}`;
  };

  const cambiarEstado = async (
    id: number,
    nuevo: 'aprobada' | 'rechazada',
  ) => {
    try {
      const updated = await updateAbsenceRequest(id, { estado: nuevo });
      setSolicitudes((prev) =>
        prev.map((s) => (s.id_solicitud === id ? updated : s)),
      );
    } catch (err: unknown) {
      alert(
        err instanceof Error
          ? err.message
          : 'No se pudo actualizar la solicitud',
      );
    }
  };

  const pendientes = solicitudes.filter((s) => s.estado === 'pendiente').length;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '20px',
        }}
      >
        <h3>Asistencia del Día: {fecha}</h3>
        <button className="btn" onClick={guardarAsistencia} disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar Asistencia'}
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-light)' }}>Cargando personal...</p>
      ) : (
        <div className="attendance-list">
          {empleados.map((emp) => (
            <div key={emp.id_user} className="attendance-item">
              <div>
                <strong>
                  {emp.nombre} {emp.ap_pat} {emp.ap_mat}
                </strong>
                <p
                  style={{
                    fontSize: '0.8rem',
                    color: '#666',
                    textTransform: 'capitalize',
                  }}
                >
                  {emp.rol}
                </p>
              </div>
              <div className="status-buttons">
                <button
                  type="button"
                  className={`btn-status presente ${asistencias[emp.id_user] === 'presente' ? 'active' : ''}`}
                  onClick={() => marcarAsistencia(emp.id_user, 'presente')}
                >
                  Presente
                </button>
                <button
                  type="button"
                  className={`btn-status tarde ${asistencias[emp.id_user] === 'tarde' ? 'active' : ''}`}
                  onClick={() => marcarAsistencia(emp.id_user, 'tarde')}
                >
                  Tarde
                </button>
                <button
                  type="button"
                  className={`btn-status ausente ${asistencias[emp.id_user] === 'ausente' ? 'active' : ''}`}
                  onClick={() => marcarAsistencia(emp.id_user, 'ausente')}
                >
                  Ausente
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECCIÓN DE VACACIONES Y BAJAS */}
      <div className="info-card" style={{ marginTop: '20px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h3 style={{ marginBottom: '5px' }}>
              Gestión de Vacaciones y Bajas
            </h3>
            <p style={{ color: '#666', fontSize: '0.9rem', margin: 0 }}>
              Aprueba o rechaza solicitudes de ausencia del personal.
              {pendientes > 0 && (
                <strong style={{ color: '#d32f2f' }}>
                  {' '}
                  {pendientes} pendiente{pendientes > 1 ? 's' : ''}
                </strong>
              )}
            </p>
          </div>
          <button
            type="button"
            className="btn"
            style={{ background: '#f1f5f9', color: '#333' }}
            onClick={() => setShowSolicitudes((s) => !s)}
          >
            {showSolicitudes
              ? 'Ocultar Solicitudes'
              : `Ver Solicitudes Pendientes${pendientes ? ` (${pendientes})` : ''}`}
          </button>
        </div>

        {showSolicitudes && (
          <div className="solicitudes-list">
            {solicitudes.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#999', padding: '20px' }}>
                No hay solicitudes registradas.
              </p>
            ) : (
              solicitudes.map((sol) => (
                <div
                  key={sol.id_solicitud}
                  className={`solicitud-item solicitud-${sol.estado}`}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        marginBottom: '5px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <strong>{getNombre(sol)}</strong>
                      <span className="solicitud-tipo">{sol.tipo}</span>
                      <span className={`badge badge-${sol.estado}`}>
                        {sol.estado}
                      </span>
                    </div>
                    <p
                      style={{
                        fontSize: '0.85rem',
                        color: '#666',
                        margin: '2px 0',
                      }}
                    >
                      <Calendar
                        size={14}
                        style={{
                          verticalAlign: 'middle',
                          marginRight: '4px',
                        }}
                      />
                      {sol.fecha_inicio} al {sol.fecha_fin}
                    </p>
                    {sol.motivo && (
                      <p
                        style={{
                          fontSize: '0.85rem',
                          color: '#888',
                          fontStyle: 'italic',
                          margin: '4px 0 0',
                        }}
                      >
                        "{sol.motivo}"
                      </p>
                    )}
                  </div>
                  {sol.estado === 'pendiente' && (
                    <div className="solicitud-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        title="Aprobar"
                        onClick={() =>
                          cambiarEstado(sol.id_solicitud, 'aprobada')
                        }
                        style={{ color: '#16a34a' }}
                      >
                        <Check size={20} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        title="Rechazar"
                        onClick={() =>
                          cambiarEstado(sol.id_solicitud, 'rechazada')
                        }
                        style={{ color: '#d32f2f' }}
                      >
                        <X size={20} />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}