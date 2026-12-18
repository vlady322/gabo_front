import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { DollarSign, TrendingUp, ShoppingBag, Package } from 'lucide-react';
import {
  fetchDailySales,
  fetchReportSummary,
  fetchTopProducts,
  type DailySalesItem,
  type ReportSummary,
  type TopProductItem,
} from '../../services/reportsService';

const COLORS = ['#d4af37', '#1a1a1a', '#333333', '#888888'];

export default function Reports() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [topProducts, setTopProducts] = useState<TopProductItem[]>([]);
  const [dailySales, setDailySales] = useState<DailySalesItem[]>([]);
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [loading, setLoading] = useState(true);

  const loadReports = async (filters?: {
    fecha_inicio?: string;
    fecha_fin?: string;
  }) => {
    setLoading(true);
    try {
      const [sumData, topData, salesData] = await Promise.all([
        fetchReportSummary(filters),
        fetchTopProducts({ ...filters, limit: 7 }),
        fetchDailySales(filters),
      ]);
      setSummary(sumData);
      setTopProducts(topData);
      setDailySales(salesData);
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : 'Error al cargar los reportes',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    loadReports({
      fecha_inicio: fechaInicio || undefined,
      fecha_fin: fechaFin || undefined,
    });
  };

  const resetFilters = () => {
    setFechaInicio('');
    setFechaFin('');
    loadReports();
  };

  const ventasChart = dailySales.map((d) => ({
    name: String(d.fecha).slice(0, 10),
    ventas: d.total,
    pedidos: d.pedidos,
  }));

  const productosChart = topProducts.map((p) => ({
    name: p.nombre,
    ventas: p.unidadesVendidas,
  }));

  const metodosChart = (summary?.porMetodoPago ?? []).map((m) => ({
    name: m.metodo_pago,
    value: m.total,
  }));

  return (
    <div>
      {/* FILTRO POR RANGO DE FECHAS */}
      <form
        onSubmit={handleFilter}
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'flex-end',
          marginBottom: '20px',
          flexWrap: 'wrap',
        }}
      >
        <div className="form-group-pos" style={{ marginBottom: 0 }}>
          <label style={{ fontSize: '0.85rem' }}>Desde</label>
          <input
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
          />
        </div>
        <div className="form-group-pos" style={{ marginBottom: 0 }}>
          <label style={{ fontSize: '0.85rem' }}>Hasta</label>
          <input
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="btn"
          style={{ padding: '9px 18px', fontSize: '0.85rem' }}
        >
          Filtrar
        </button>
        {(fechaInicio || fechaFin) && (
          <button
            type="button"
            className="btn"
            style={{
              padding: '9px 18px',
              fontSize: '0.85rem',
              background: '#e2e8f0',
              color: '#333',
            }}
            onClick={resetFilters}
          >
            Limpiar
          </button>
        )}
      </form>

      {loading || !summary ? (
        <p style={{ color: 'var(--text-light)' }}>Calculando métricas...</p>
      ) : (
        <>
          {/* TARJETAS DE RESUMEN (KPIs) */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-icon">
                <DollarSign size={24} />
              </div>
              <div className="kpi-info">
                <h4>Ingresos Totales</h4>
                <span>Bs. {summary.resumen.ingresosTotales.toFixed(2)}</span>
              </div>
            </div>
            <div className="kpi-card">
              <div
                className="kpi-icon"
                style={{ background: '#eff6ff', color: '#2563eb' }}
              >
                <TrendingUp size={24} />
              </div>
              <div className="kpi-info">
                <h4>Balance Neto</h4>
                <span>Bs. {summary.resumen.balanceNeto.toFixed(2)}</span>
              </div>
            </div>
            <div className="kpi-card">
              <div
                className="kpi-icon"
                style={{ background: '#fff7ed', color: '#ea580c' }}
              >
                <ShoppingBag size={24} />
              </div>
              <div className="kpi-info">
                <h4>Pedidos Atendidos</h4>
                <span>{summary.resumen.totalPedidos}</span>
              </div>
            </div>
            <div className="kpi-card">
              <div
                className="kpi-icon"
                style={{ background: '#fef2f2', color: '#dc2626' }}
              >
                <Package size={24} />
              </div>
              <div className="kpi-info">
                <h4>Egresos (Suministros + Gastos)</h4>
                <span>Bs. {summary.resumen.egresosTotales.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* GRAFICOS */}
          <div className="charts-grid">
            <div className="chart-card" style={{ gridColumn: '1 / -1' }}>
              <h3>Tendencia de Ventas por Día</h3>
              <div style={{ height: '300px' }}>
                {ventasChart.length === 0 ? (
                  <p style={{ color: '#999', paddingTop: '40px', textAlign: 'center' }}>
                    Sin datos de ventas en el rango seleccionado.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={ventasChart}
                      margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip formatter={(value) => `Bs. ${value}`} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="ventas"
                        name="Ventas Totales (Bs.)"
                        stroke="#d4af37"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="chart-card">
              <h3>Productos Más Vendidos</h3>
              <div style={{ height: '300px' }}>
                {productosChart.length === 0 ? (
                  <p style={{ color: '#999', paddingTop: '40px', textAlign: 'center' }}>
                    Sin productos vendidos registrados aún.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={productosChart}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" axisLine={false} tickLine={false} />
                      <YAxis
                        dataKey="name"
                        type="category"
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: '#f5f5f5' }}
                        formatter={(value) => `${value} unidades`}
                      />
                      <Bar
                        dataKey="ventas"
                        fill="#d4af37"
                        radius={[0, 4, 4, 0]}
                        barSize={20}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="chart-card">
              <h3>Ingresos por Método de Pago</h3>
              <div style={{ height: '300px' }}>
                {metodosChart.length === 0 ? (
                  <p style={{ color: '#999', paddingTop: '40px', textAlign: 'center' }}>
                    Sin pagos registrados aún.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={metodosChart}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) =>
                          `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                        }
                      >
                        {metodosChart.map((_entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `Bs. ${value}`} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}