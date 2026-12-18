import { useEffect, useState } from 'react';
import { Banknote, QrCode, Trash2 } from 'lucide-react';
import { resolveImageUrl } from '../../services/api';
import { createOrder } from '../../services/ordersService';
import { fetchCategories, fetchProducts } from '../../services/productsService';
import { fetchReservations, type Reserva } from '../../services/reservationsService';
import type { Categoria, Producto } from '../../types/product';

export default function NewOrder() {
  const [products, setProducts] = useState<Producto[]>([]);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [selectedCat, setSelectedCat] = useState<number | 'all'>('all');
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [reservaId, setReservaId] = useState<string>('');

  const [cart, setCart] = useState<{ producto: Producto; cantidad: number }[]>([]);
  const [nombreCliente, setNombreCliente] = useState('');
  const [tipoEntrega, setTipoEntrega] = useState('Mesa');
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [prods, cats, resList] = await Promise.all([
          fetchProducts({ disponible: true }),
          fetchCategories(),
          fetchReservations().catch(() => [] as Reserva[]),
        ]);
        setProducts(prods);
        setCategories(cats);
        setReservas(
          resList.filter(
            (r) => !r.pedido_id && r.estado.toLowerCase() !== 'cancelada',
          ),
        );
      } catch (err: unknown) {
        alert(
          err instanceof Error
            ? err.message
            : 'Error cargando catálogo de productos',
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSelectReserva = (idStr: string) => {
    setReservaId(idStr);
    if (!idStr) return;
    const found = reservas.find((r) => r.id_reserva === Number(idStr));
    if (found) {
      setNombreCliente(found.nombre_cliente);
      setTipoEntrega('Mesa');
    }
  };

  const addToCart = (producto: Producto) => {
    const existing = cart.find(
      (item) => item.producto.id_prod === producto.id_prod,
    );
    if (existing) {
      setCart(
        cart.map((item) =>
          item.producto.id_prod === producto.id_prod
            ? { ...item, cantidad: item.cantidad + 1 }
            : item,
        ),
      );
    } else {
      setCart([...cart, { producto, cantidad: 1 }]);
    }
  };

  const updateQuantity = (id_prod: number, delta: number) => {
    setCart(
      cart
        .map((item) => {
          if (item.producto.id_prod === id_prod) {
            const newQty = item.cantidad + delta;
            return newQty > 0 ? { ...item, cantidad: newQty } : item;
          }
          return item;
        })
        .filter((item) => item.cantidad > 0),
    );
  };

  const removeFromCart = (id_prod: number) => {
    setCart(cart.filter((item) => item.producto.id_prod !== id_prod));
  };

  const total = cart.reduce(
    (acc, item) => acc + Number(item.producto.precio) * item.cantidad,
    0,
  );

  const handleCheckout = async () => {
    if (cart.length === 0) return alert('El carrito está vacío');
    if (!nombreCliente.trim()) return alert('Ingrese el nombre del cliente');

    setSubmitting(true);
    try {
      const created = await createOrder({
        nombre_cliente: nombreCliente.trim(),
        tipo_entrega: tipoEntrega,
        metodo_pago: metodoPago,
        reserva_id: reservaId ? Number(reservaId) : undefined,
        items: cart.map((item) => ({
          id_prod: item.producto.id_prod,
          cantidad: item.cantidad,
        })),
      });

      alert(
        `Pedido #${created.numero_orden_dia} registrado con éxito.\nTotal: Bs. ${Number(created.total).toFixed(2)}\nPago: ${created.metodo_pago}`,
      );

      setCart([]);
      setNombreCliente('');
      setReservaId('');
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : 'Error al registrar el pedido',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const visibleProducts =
    selectedCat === 'all'
      ? products
      : products.filter((p) => p.id_cat === selectedCat);

  return (
    <div className="pos-container">
      {/* CATÁLOGO DE PRODUCTOS */}
      <div className="products-section">
        <h3 style={{ marginBottom: '15px' }}>Selecciona los productos</h3>

        <div className="category-tabs">
          <button
            type="button"
            className={`category-btn ${selectedCat === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCat('all')}
          >
            Todos
          </button>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat.id_cat}
              className={`category-btn ${selectedCat === cat.id_cat ? 'active' : ''}`}
              onClick={() => setSelectedCat(cat.id_cat)}
            >
              {cat.nombre}
            </button>
          ))}
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-light)' }}>Cargando productos...</p>
        ) : (
          <div className="product-grid-pos">
            {visibleProducts.map((prod) => (
              <div
                className="product-card-pos"
                key={prod.id_prod}
                onClick={() => addToCart(prod)}
              >
                <img
                  src={resolveImageUrl(prod.img_url)}
                  alt={prod.nombre}
                />
                <h4 style={{ fontSize: '0.9rem' }}>{prod.nombre}</h4>
                <p style={{ color: 'var(--accent)', fontWeight: 'bold' }}>
                  Bs. {Number(prod.precio).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CARRITO Y CHECKOUT */}
      <div className="cart-section">
        <h3 style={{ marginBottom: '15px' }}>Resumen del Pedido</h3>

        <div className="cart-items">
          {cart.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#aaa', marginTop: '20px' }}>
              Agrega productos al pedido
            </p>
          ) : (
            cart.map((item) => (
              <div className="cart-item" key={item.producto.id_prod}>
                <div className="cart-item-info">
                  <h4>{item.producto.nombre}</h4>
                  <p>
                    Bs. {Number(item.producto.precio).toFixed(2)} x{' '}
                    {item.cantidad}
                  </p>
                </div>
                <div className="cart-controls">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.producto.id_prod, -1)}
                  >
                    -
                  </button>
                  <span>{item.cantidad}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.producto.id_prod, 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.producto.id_prod)}
                    style={{ color: 'red', marginLeft: '10px' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="cart-summary">
          {reservas.length > 0 && (
            <div className="form-group-pos">
              <label>Vincular Reserva (Opcional)</label>
              <select
                value={reservaId}
                onChange={(e) => handleSelectReserva(e.target.value)}
              >
                <option value="">-- Sin reserva --</option>
                {reservas.map((r) => (
                  <option key={r.id_reserva} value={r.id_reserva}>
                    #{r.id_reserva} - {r.nombre_cliente} ({r.hora_reserva})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group-pos">
            <label>Nombre del Cliente</label>
            <input
              type="text"
              value={nombreCliente}
              onChange={(e) => setNombreCliente(e.target.value)}
              placeholder="Ej. Juan Pérez"
            />
          </div>

          <div className="form-group-pos">
            <label>Tipo de Entrega</label>
            <select
              value={tipoEntrega}
              onChange={(e) => setTipoEntrega(e.target.value)}
            >
              <option value="Mesa">Para Servir en Mesa</option>
              <option value="Llevar">Para Llevar</option>
            </select>
          </div>

          <label
            style={{
              display: 'block',
              marginBottom: '5px',
              fontSize: '0.9rem',
            }}
          >
            Método de Pago
          </label>
          <div className="payment-methods">
            <div
              className={`payment-btn ${metodoPago === 'Efectivo' ? 'selected' : ''}`}
              onClick={() => setMetodoPago('Efectivo')}
            >
              <Banknote size={20} />
              <span>Efectivo</span>
            </div>
            <div
              className={`payment-btn ${metodoPago === 'QR' ? 'selected' : ''}`}
              onClick={() => setMetodoPago('QR')}
            >
              <QrCode size={20} />
              <span>QR</span>
            </div>
          </div>

          <div className="summary-row">
            <span>Subtotal:</span>
            <span>Bs. {total.toFixed(2)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>TOTAL:</span>
            <span>Bs. {total.toFixed(2)}</span>
          </div>

          <button
            type="button"
            className="btn"
            style={{ width: '100%' }}
            onClick={handleCheckout}
            disabled={submitting}
          >
            {submitting ? 'Registrando...' : 'Cobrar y Registrar Pedido'}
          </button>
        </div>
      </div>
    </div>
  );
}