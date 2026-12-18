import { useEffect, useState } from 'react';
import { Plus, X, Edit, Trash2 } from 'lucide-react';
import {
  createUser,
  deleteUser,
  fetchUsers,
  updateUser,
} from '../../services/authService';
import PasswordStrength from '../auth/PasswordStrength';
import type { Usuario, Rol } from '../../types/auth';

const EMPTY_FORM = {
  nombre: '',
  ap_pat: '',
  ap_mat: '',
  ci: '',
  username: '',
  correo: '',
  password: '',
  rol: 'mesero' as Rol,
};

export default function Employees() {
  const [employees, setEmployees] = useState<Usuario[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const data = await fetchUsers();
      setEmployees(data);
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : 'Error al cargar empleados',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setError('');
    setIsModalOpen(true);
  };

  const openEdit = (emp: Usuario) => {
    setEditingId(emp.id_user);
    setFormData({
      nombre: emp.nombre,
      ap_pat: emp.ap_pat,
      ap_mat: emp.ap_mat,
      ci: emp.ci,
      username: emp.username,
      correo: emp.correo,
      password: '',
      rol: emp.rol,
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      if (editingId !== null) {
        const payload: Record<string, unknown> = {
          nombre: formData.nombre.trim(),
          ap_pat: formData.ap_pat.trim(),
          ap_mat: formData.ap_mat.trim(),
          ci: formData.ci.trim(),
          username: formData.username.trim(),
          correo: formData.correo.trim(),
          rol: formData.rol,
        };
        if (formData.password.trim()) {
          payload.password = formData.password;
        }
        const updated = await updateUser(editingId, payload);
        setEmployees((prev) =>
          prev.map((u) => (u.id_user === editingId ? updated : u)),
        );
      } else {
        if (!formData.password.trim()) {
          setError('La contraseña es obligatoria');
          setSaving(false);
          return;
        }
        const created = await createUser({
          nombre: formData.nombre.trim(),
          ap_pat: formData.ap_pat.trim(),
          ap_mat: formData.ap_mat.trim(),
          ci: formData.ci.trim(),
          username: formData.username.trim(),
          correo: formData.correo.trim(),
          password: formData.password,
          rol: formData.rol,
        });
        setEmployees((prev) => [...prev, created]);
      }

      setIsModalOpen(false);
      setEditingId(null);
      setFormData(EMPTY_FORM);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'No se pudo guardar el empleado',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Eliminar este empleado?')) return;
    try {
      await deleteUser(id);
      setEmployees((prev) => prev.filter((u) => u.id_user !== id));
    } catch (err: unknown) {
      alert(
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar el empleado',
      );
    }
  };

  return (
    <div className="table-container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '20px',
        }}
      >
        <h3>Lista de Empleados</h3>
        <button
          className="btn"
          onClick={openCreate}
          style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
        >
          <Plus size={18} /> Nuevo Empleado
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-light)' }}>Cargando personal...</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre Completo</th>
              <th>CI</th>
              <th>Username</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id_user}>
                <td>#{emp.id_user}</td>
                <td>
                  <strong>
                    {emp.nombre} {emp.ap_pat} {emp.ap_mat}
                  </strong>
                </td>
                <td>{emp.ci}</td>
                <td>{emp.username}</td>
                <td>{emp.correo}</td>
                <td>
                  <span
                    className="badge"
                    style={{
                      background: '#e3f2fd',
                      color: '#1976d2',
                      textTransform: 'capitalize',
                    }}
                  >
                    {emp.rol}
                  </span>
                </td>
                <td>
                  <div className="actions-cell">
                    <button
                      className="btn-icon"
                      title="Editar"
                      onClick={() => openEdit(emp)}
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      className="btn-icon"
                      title="Eliminar"
                      onClick={() => handleDelete(emp.id_user)}
                    >
                      <Trash2 size={18} color="#d32f2f" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {editingId !== null
                  ? 'Editar Empleado'
                  : 'Registrar Nuevo Empleado'}
              </h2>
              <button
                className="close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group-pos">
                  <label>Nombre</label>
                  <input
                    type="text"
                    name="nombre"
                    required
                    maxLength={15}
                    value={formData.nombre}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group-pos">
                  <label>Apellido Paterno</label>
                  <input
                    type="text"
                    name="ap_pat"
                    required
                    maxLength={15}
                    value={formData.ap_pat}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group-pos">
                  <label>Apellido Materno</label>
                  <input
                    type="text"
                    name="ap_mat"
                    required
                    maxLength={15}
                    value={formData.ap_mat}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group-pos">
                  <label>C.I.</label>
                  <input
                    type="text"
                    name="ci"
                    required
                    value={formData.ci}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="form-group-pos">
                <label>Username</label>
                <input
                  type="text"
                  name="username"
                  required
                  minLength={3}
                  maxLength={30}
                  value={formData.username}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group-pos">
                <label>Correo Electrónico</label>
                <input
                  type="email"
                  name="correo"
                  required
                  value={formData.correo}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group-pos">
                <label>
                  {editingId !== null
                    ? 'Nueva Contraseña (opcional)'
                    : 'Contraseña'}
                </label>
                <input
                  type="password"
                  name="password"
                  required={editingId === null}
                  minLength={6}
                  value={formData.password}
                  onChange={handleChange}
                />
                <PasswordStrength password={formData.password} />
              </div>
              <div className="form-group-pos">
                <label>Rol</label>
                <select name="rol" value={formData.rol} onChange={handleChange}>
                  <option value="admin">Administrador</option>
                  <option value="gerente">Gerente</option>
                  <option value="recepcionista">Recepcionista</option>
                  <option value="mesero">Mesero</option>
                  <option value="cocinero">Cocinero</option>
                </select>
              </div>
              {error && (
                <div className="auth-error" style={{ marginBottom: '10px' }}>
                  {error}
                </div>
              )}
              <button
                type="submit"
                className="btn"
                style={{ width: '100%', marginTop: '10px' }}
                disabled={saving}
              >
                {saving
                  ? 'Guardando...'
                  : editingId !== null
                    ? 'Guardar Cambios'
                    : 'Guardar Empleado'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}