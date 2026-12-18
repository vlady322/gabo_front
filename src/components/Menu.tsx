import { useEffect, useState } from 'react';
import { resolveImageUrl } from '../services/api';
import { fetchCategories, fetchProducts } from '../services/productsService';
import type { Categoria, Producto } from '../types/product';

export default function Menu() {
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [products, setProducts] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [cats, prods] = await Promise.all([
          fetchCategories(),
          fetchProducts({ disponible: true }),
        ]);
        setCategories(cats);
        setProducts(prods);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'No se pudo cargar el menú',
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <section id="menu" className="menu-section">
      <div className="container">
        <h2 className="section-title">Nuestro Menú</h2>
        <p className="section-subtitle">
          Platos preparados con los mejores ingredientes
        </p>

        {loading && (
          <p style={{ textAlign: 'center', color: 'var(--text-light)' }}>
            Cargando carta...
          </p>
        )}

        {error && (
          <p style={{ textAlign: 'center', color: '#d32f2f' }}>{error}</p>
        )}

        {!loading &&
          !error &&
          categories.map((cat) => {
            const items = products.filter((p) => p.id_cat === cat.id_cat);
            if (items.length === 0) return null;

            const isDrink = cat.nombre.toLowerCase().includes('bebida');

            return (
              <div key={cat.id_cat} style={{ marginBottom: '50px' }}>
                <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>
                  {cat.nombre}
                </h3>
                <div className="menu-grid">
                  {items.map((plato) => (
                    <div className="menu-card" key={plato.id_prod}>
                      <img
                        src={resolveImageUrl(plato.img_url)}
                        alt={plato.nombre}
                        style={
                          isDrink
                            ? {
                                objectFit: 'contain',
                                backgroundColor: '#f0f0f0',
                              }
                            : undefined
                        }
                      />
                      <div className="menu-info">
                        <h3>{plato.nombre}</h3>
                        <p className="menu-price">
                          {Number(plato.precio).toFixed(2)} Bs
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
      </div>
    </section>
  );
}