import { useState } from 'react';
import { createPublicReservation } from '../services/reservationsService';

const INITIAL_FORM = {
  nombre: '',
  telefono: '',
  fecha: '',
  hora: '',
  personas: '2',
  preOrder: '',
};

export default function ReservationForm() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      const created = await createPublicReservation({
        nombre_cliente: formData.nombre.trim(),
        telefono: formData.telefono.trim(),
        cantidad_personas: Number(formData.personas),
        fecha_reserva: formData.fecha,
        hora_reserva: formData.hora,
        notas: formData.preOrder.trim() || undefined,
      });

      setFeedback({
        type: 'ok',
        text: `¡Reserva #${created.id_reserva} confirmada para ${created.nombre_cliente}! Te esperamos el ${created.fecha_reserva} a las ${created.hora_reserva}.`,
      });
      setFormData(INITIAL_FORM);
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No se pudo registrar la reserva',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reservas" className="reservation-section">
      <div className="container">
        <h2>Haz tu Reserva</h2>
        <p>
          Reserva tu mesa y adelanta tu pedido para que esté listo al llegar.
        </p>

        <form className="reservation-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre Completo</label>
            <input
              type="text"
              name="nombre"
              required
              value={formData.nombre}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Teléfono</label>
            <input
              type="tel"
              name="telefono"
              required
              value={formData.telefono}
              onChange={handleChange}
            />
          </div>
          <div style={{ display: 'flex', gap: '15px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Fecha</label>
              <input
                type="date"
                name="fecha"
                required
                value={formData.fecha}
                onChange={handleChange}
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Hora</label>
              <input
                type="time"
                name="hora"
                min="09:00"
                max="17:00"
                required
                value={formData.hora}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Cantidad de Personas</label>
            <input
              type="number"
              name="personas"
              min={1}
              max={50}
              required
              value={formData.personas}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>¿Deseas adelantar tu pedido? (Opcional)</label>
            <textarea
              name="preOrder"
              placeholder="Ej: 2 Rapes y 2 Limonadas..."
              value={formData.preOrder}
              onChange={handleChange}
            ></textarea>
          </div>

          {feedback && (
            <div
              style={{
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '15px',
                fontSize: '0.9rem',
                background: feedback.type === 'ok' ? '#dcfce7' : '#fee2e2',
                color: feedback.type === 'ok' ? '#166534' : '#991b1b',
              }}
            >
              {feedback.text}
            </div>
          )}

          <button
            type="submit"
            className="btn"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Registrando reserva...' : 'Confirmar Reserva'}
          </button>
        </form>
      </div>
    </section>
  );
}