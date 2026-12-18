import { useEffect, useState } from 'react';
import { Plus, X, Trash2 } from 'lucide-react';
import {
  createExpense,
  createSupply,
  deleteExpense,
  deleteSupply,
  fetchExpenses,
  fetchSupplies,
  type GastoOperativo,
  type Suministro,
} from '../../services/financesService';

export default function Supplies() {
  const [tab, setTab] = useState<'supplies' | 'expenses'>('supplies');
  const [supplies, setSupplies] = useState<Suministro[]>([]);
  const [expenses, setExpenses] = useState<GastoOperativo[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const today = new Date().toLocaleDateString('sv-SE');
  const [formData, setFormData] = useState({
    descripcion: '',
    monto: '',
    fecha: today,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [supList, expList] = await Promise.all([
        fetchSupplies(),
        fetchExpenses(),
      ]);
      setSupplies(supList);
      setExpenses(expList);
    } catch (err: unknown) {
      alert(
        err instanceof Error
          ? err.message
          : 'Error al cargar registros financieros',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (tab === 'supplies') {
        const created = await createSupply({
          descripcion: formData.descripcion.trim(),
          costo: parseFloat(formData.monto),
          fecha_compra: formData.fecha,
        });
        setSupplies((prev) => [created, ...prev]);
      } else {
        const created = await createExpense({
          descripcion: formData.descripcion.trim(),
          monto: parseFloat(formData.monto),
          fecha: formData.fecha,
        });
        setExpenses((prev) => [created, ...prev]);
      }

      setIsModalOpen(false);
      setFormData({ descripcion: '', monto: '', fecha: today });
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : 'No se pudo guardar el registro',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSupply = async (id: number) => {
    if (!window.confirm('¿Está seguro de eliminar este registro de suministro?'))
      return;
    try {
      await deleteSupply(id);
      setSupplies((prev) => prev.filter((sum) => sum.id_sum !== id));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error al eliminar');
    }
  };

  const handleDeleteExpense = async (id: number) => {
    if (!window.confirm('¿Está seguro de eliminar este gasto operativo?'))
      return;
    try {
      await deleteExpense(id);
      setExpenses((prev) => prev.filter((g) => g.id_gasto !== id));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error al eliminar');
    }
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
        <div className="category-tabs" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className={`category-btn ${tab === 'supplies' ? 'active' : ''}`}
            onClick={() => setTab('supplies')}
          >
            Suministros y Compras
          </button>
          <button
            type="button"
            className={`category-btn ${tab === 'expenses' ? 'active' : ''}`}
            onClick={() => setTab('expenses')}
          >
            Gastos Operativos
          </button>
        </div>

        <button
          className="btn"
          onClick={() => {
            setFormData({ descripcion: '', monto: '', fecha: today });
            setIsModalOpen(true);
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
        >
          <Plus size={18} />
          {tab === 'supplies' ? 'Registrar Suministro' : 'Registrar Gasto'}
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-light)' }}>Cargando registros...</p>
      ) : tab === 'supplies' ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Descripción</th>
              <th>Costo (Bs.)</th>
              <th>Fecha de Compra</th>
              <th>Registrado por</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {supplies.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: '#999' }}>
                  No hay suministros registrados.
                </td>
              </tr>
            ) : (
              supplies.map((sum) => (
                <tr key={sum.id_sum}>
                  <td>#{sum.id_sum}</td>
                  <td>
                    <strong>{sum.descripcion}</strong>
                  </td>
                  <td>Bs. {Number(sum.costo).toFixed(2)}</td>
                  <td>{sum.fecha_compra}</td>
                  <td>
                    {sum.usuario
                      ? `${sum.usuario.nombre} (${sum.usuario.username})`
                      : `Usuario #${sum.id_user}`}
                  </td>
                  <td>
                    <button
                      className="btn-icon"
                      title="Eliminar"
                      onClick={() => handleDeleteSupply(sum.id_sum)}
                    >
                      <Trash2 size={18} color="#d32f2f" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Descripción</th>
              <th>Monto (Bs.)</th>
              <th>Fecha</th>
              <th>Registrado por</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: '#999' }}>
                  No hay gastos operativos registrados.
                </td>
              </tr>
            ) : (
              expenses.map((g) => (
                <tr key={g.id_gasto}>
                  <td>#{g.id_gasto}</td>
                  <td>
                    <strong>{g.descripcion}</strong>
                  </td>
                  <td>Bs. {Number(g.monto).toFixed(2)}</td>
                  <td>{g.fecha}</td>
                  <td>
                    {g.usuario
                      ? `${g.usuario.nombre} (${g.usuario.username})`
                      : `Usuario #${g.id_user}`}
                  </td>
                  <td>
                    <button
                      className="btn-icon"
                      title="Eliminar"
                      onClick={() => handleDeleteExpense(g.id_gasto)}
                    >
                      <Trash2 size={18} color="#d32f2f" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {tab === 'supplies'
                  ? 'Registrar Suministro'
                  : 'Registrar Gasto Operativo'}
              </h2>
              <button
                className="close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group-pos">
                <label>
                  {tab === 'supplies'
                    ? 'Descripción (Ej: 1 Kilo de Tomates)'
                    : 'Descripción (Ej: Factura de Luz / Gas)'}
                </label>
                <textarea
                  name="descripcion"
                  required
                  value={formData.descripcion}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid #ddd',
                    minHeight: '80px',
                    fontFamily: 'inherit',
                  }}
                />
              </div>
              <div className="form-row">
                <div className="form-group-pos">
                  <label>
                    {tab === 'supplies' ? 'Costo Total (Bs.)' : 'Monto (Bs.)'}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    name="monto"
                    required
                    value={formData.monto}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group-pos">
                  <label>Fecha</label>
                  <input
                    type="date"
                    name="fecha"
                    required
                    value={formData.fecha}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="btn"
                style={{ width: '100%', marginTop: '10px' }}
                disabled={saving}
              >
                {saving ? 'Guardando...' : 'Guardar Registro'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}