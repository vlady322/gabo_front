import { useEffect, useState } from 'react';
import { Plus, X, Edit, Trash2, Upload } from 'lucide-react';
import { resolveImageUrl } from '../../services/api';
import {
  createProduct,
  deleteProduct,
  fetchCategories,
  fetchProducts,
  updateProduct,
  uploadProductImage,
} from '../../services/productsService';
import type { Categoria, Producto } from '../../types/product';

const EMPTY = {
  nombre: '',
  precio: '',
  id_cat: '',
  disponible: true,
  img_url: '',
};

export default function Products() {
  const [products, setProducts] = useState<Producto[]>([]);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : 'Error al cargar productos',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setFormData({
      ...EMPTY,
      id_cat: categories[0] ? String(categories[0].id_cat) : '1',
    });
    setError('');
    setIsModalOpen(true);
  };

  const openEdit = (p: Producto) => {
    setEditingId(p.id_prod);
    setFormData({
      nombre: p.nombre,
      precio: String(p.precio),
      id_cat: String(p.id_cat),
      disponible: p.disponible,
      img_url: p.img_url ?? '',
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const value =
      e.target.type === 'checkbox'
        ? (e.target as HTMLInputElement).checked
        : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const res = await uploadProductImage(file);
      setFormData((prev) => ({ ...prev, img_url: res.img_url }));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Error al subir la imagen',
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.nombre.trim()) {
      setError('El nombre del producto es obligatorio');
      return;
    }

    const parsedPrice = parseFloat(formData.precio);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Ingresa un precio válido');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        nombre: formData.nombre.trim(),
        precio: parsedPrice,
        id_cat: parseInt(formData.id_cat, 10),
        disponible: formData.disponible,
        img_url: formData.img_url.trim() || undefined,
      };

      if (editingId !== null) {
        const updated = await updateProduct(editingId, payload);
        setProducts((prev) =>
          prev.map((p) => (p.id_prod === editingId ? updated : p)),
        );
      } else {
        const created = await createProduct(payload);
        setProducts((prev) => [...prev, created]);
      }

      setIsModalOpen(false);
      setEditingId(null);
      setFormData(EMPTY);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'No se pudo guardar el producto',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Eliminar este producto?')) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id_prod !== id));
    } catch (err: unknown) {
      alert(
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar el producto',
      );
    }
  };

  const getCategoryName = (prod: Producto) => {
    if (prod.categoria?.nombre) return prod.categoria.nombre;
    const found = categories.find((c) => c.id_cat === prod.id_cat);
    return found ? found.nombre : `Cat. #${prod.id_cat}`;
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
        <h3>Catálogo de Productos</h3>
        <button
          className="btn"
          onClick={openCreate}
          style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
        >
          <Plus size={18} /> Nuevo Producto
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-light)' }}>Cargando productos...</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Categoría</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((prod) => (
              <tr key={prod.id_prod}>
                <td>#{prod.id_prod}</td>
                <td>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      background: '#eee',
                      borderRadius: '6px',
                      overflow: 'hidden',
                    }}
                  >
                    {prod.img_url && (
                      <img
                        src={resolveImageUrl(prod.img_url)}
                        alt={prod.nombre}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                        onError={(e) =>
                          (e.currentTarget.style.display = 'none')
                        }
                      />
                    )}
                  </div>
                </td>
                <td>
                  <strong>{prod.nombre}</strong>
                </td>
                <td>Bs. {Number(prod.precio).toFixed(2)}</td>
                <td>{getCategoryName(prod)}</td>
                <td>
                  <span
                    className={`badge ${prod.disponible ? 'badge-listo' : 'badge-pendiente'}`}
                  >
                    {prod.disponible ? 'Disponible' : 'Agotado'}
                  </span>
                </td>
                <td>
                  <div className="actions-cell">
                    <button
                      className="btn-icon"
                      title="Editar"
                      onClick={() => openEdit(prod)}
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      className="btn-icon"
                      title="Eliminar"
                      onClick={() => handleDelete(prod.id_prod)}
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
                {editingId !== null ? 'Editar Producto' : 'Registrar Producto'}
              </h2>
              <button
                className="close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group-pos">
                <label>Nombre del Producto</label>
                <input
                  type="text"
                  name="nombre"
                  required
                  maxLength={100}
                  value={formData.nombre}
                  onChange={handleChange}
                />
              </div>
              <div className="form-row">
                <div className="form-group-pos">
                  <label>Precio (Bs.)</label>
                  <input
                    type="number"
                    name="precio"
                    required
                    min="0"
                    step="0.01"
                    value={formData.precio}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group-pos">
                  <label>Categoría</label>
                  <select
                    name="id_cat"
                    value={formData.id_cat}
                    onChange={handleChange}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id_cat} value={cat.id_cat}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group-pos">
                <label>Subir Imagen (JPG/PNG/WEBP)</label>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 14px',
                    background: '#f1f5f9',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                  }}
                >
                  <Upload size={16} />
                  <span>
                    {uploading ? 'Subiendo imagen...' : 'Seleccionar archivo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              <div className="form-group-pos">
                <label>Ruta o URL de la Imagen</label>
                <input
                  type="text"
                  name="img_url"
                  placeholder="/uploads/products/plato.png o https://..."
                  value={formData.img_url}
                  onChange={handleChange}
                />
              </div>

              {formData.img_url && (
                <div style={{ marginBottom: '12px', textAlign: 'center' }}>
                  <img
                    src={resolveImageUrl(formData.img_url)}
                    alt="Vista previa"
                    style={{
                      maxHeight: '110px',
                      borderRadius: '8px',
                      border: '1px solid #eee',
                    }}
                  />
                </div>
              )}

              <div
                className="form-group-pos"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '15px',
                }}
              >
                <input
                  type="checkbox"
                  name="disponible"
                  checked={formData.disponible}
                  onChange={handleChange}
                  style={{ width: 'auto' }}
                />
                <label style={{ marginBottom: 0 }}>Producto Disponible</label>
              </div>

              {error && (
                <div className="auth-error" style={{ marginBottom: '10px' }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn"
                style={{ width: '100%' }}
                disabled={saving || uploading}
              >
                {saving
                  ? 'Guardando...'
                  : editingId !== null
                    ? 'Guardar Cambios'
                    : 'Guardar Producto'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}