import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, FileText, Package, Users, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { Pedido, Producto, Cliente } from '../types';

interface DashboardProps {
  setActiveView: (view: string) => void;
}

interface DashboardData {
  totalDia: number;
  pedidosTotales: number;
  pedidosRecientes: Pedido[];
  stockBajoCount: number;
  clientesTotal: number;
  productosTop: Producto[];
}

const CACHE_KEY = 'dashboard_cache';
const CACHE_TTL = 60_000; // 1 minuto

function readCache(): DashboardData | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { data, ts } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL) return null;
    return data;
  } catch {
    return null;
  }
}

function writeCache(data: DashboardData) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
  } catch {}
}

// Skeleton card
const SkeletonCard = () => (
  <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-bakery-wheat dark:border-dark-border shadow-sm animate-pulse">
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <div className="h-3 w-24 bg-stone-200 dark:bg-dark-border rounded-full" />
        <div className="h-7 w-16 bg-stone-200 dark:bg-dark-border rounded-full" />
      </div>
      <div className="w-12 h-12 rounded-xl bg-stone-200 dark:bg-dark-border" />
    </div>
  </div>
);

const SkeletonRow = () => (
  <div className="flex items-center justify-between p-4 rounded-xl border border-stone-50 dark:border-dark-border animate-pulse">
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-full bg-stone-200 dark:bg-dark-border" />
      <div className="space-y-1.5">
        <div className="h-3 w-28 bg-stone-200 dark:bg-dark-border rounded-full" />
        <div className="h-2.5 w-20 bg-stone-100 dark:bg-dark-surface rounded-full" />
      </div>
    </div>
    <div className="h-4 w-16 bg-stone-200 dark:bg-dark-border rounded-full" />
  </div>
);

export const Dashboard: React.FC<DashboardProps> = ({ setActiveView }) => {
  const cached = readCache();
  const [data, setData] = useState<DashboardData | null>(cached);
  const [loading, setLoading] = useState(!cached);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);

    try {
      const [resPedidos, resProductos, resClientes] = await Promise.all([
        api.get<Pedido[]>('/pedidos/'),
        api.get<Producto[]>('/productos/'),
        api.get<Cliente[]>('/clientes/'),
      ]);

      const pedidos = resPedidos.data;
      const productos = resProductos.data;
      const clientes = resClientes.data;

      const hoy = new Date().toISOString().split('T')[0];
      const pedidosHoy = pedidos.filter(p => p.fecha_pedido?.startsWith(hoy));
      const totalDia = pedidosHoy.reduce((acc, p) => acc + Number(p.total), 0);

      const result: DashboardData = {
        totalDia,
        pedidosTotales: pedidos.length,
        pedidosRecientes: pedidos.slice(-5).reverse(),
        stockBajoCount: productos.filter(p => p.stock < 10).length,
        clientesTotal: clientes.length,
        productosTop: productos.slice(0, 4),
      };

      writeCache(result);
      setData(result);
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (cached) {
      // Datos cacheados visibles inmediatamente; refresca silencioso en fondo
      fetchData(true);
    } else {
      fetchData(false);
    }
  }, []);

  const stats = data
    ? [
        { label: 'Ventas del día', value: `$${data.totalDia.toFixed(2)}`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50', navigateTo: 'orders' },
        { label: 'Pedidos Totales', value: data.pedidosTotales.toString(), icon: FileText, color: 'text-amber-600', bg: 'bg-amber-50', navigateTo: 'orders' },
        { label: 'Stock Bajo', value: `${data.stockBajoCount} Insumos`, icon: Package, color: 'text-rose-600', bg: 'bg-rose-50', navigateTo: 'inventory' },
        { label: 'Clientes Registrados', value: data.clientesTotal.toString(), icon: Users, color: 'text-bakery-gold', bg: 'bg-bakery-wheat/30', navigateTo: 'clients' },
      ]
    : [];

  return (
    <div className="p-6 space-y-6">

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => setActiveView(stat.navigateTo)}
                className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-bakery-wheat dark:border-dark-border shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-stone-500 dark:text-dark-muted text-sm font-medium">{stat.label}</p>
                    <h3 className="text-2xl font-bold mt-1 dark:text-bakery-wheat">{stat.value}</h3>
                  </div>
                  <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                    <stat.icon size={24} />
                  </div>
                </div>
              </motion.div>
            ))}
      </div>

      {/* Bottom panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Pedidos recientes */}
        <div className="lg:col-span-2 bg-white dark:bg-dark-card rounded-2xl border border-bakery-wheat dark:border-dark-border shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold dark:text-bakery-wheat">Pedidos Recientes</h3>
            <div className="flex items-center gap-3">
              {refreshing && (
                <RefreshCw size={14} className="text-stone-300 dark:text-dark-muted animate-spin" />
              )}
              <button
                onClick={() => setActiveView('orders')}
                className="text-sm font-bold text-bakery-gold hover:underline"
              >
                Ver todos
              </button>
            </div>
          </div>
          <div className="space-y-4">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
              : data?.pedidosRecientes.map((pedido) => (
                  <div
                    key={pedido.id_pedido}
                    className="flex items-center justify-between p-4 rounded-xl border border-stone-50 dark:border-dark-border hover:bg-stone-50 dark:hover:bg-dark-surface transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-bakery-wheat/30 dark:bg-dark-border flex items-center justify-center text-bakery-brown dark:text-bakery-wheat font-bold text-xs">
                        #{pedido.id_pedido}
                      </div>
                      <div>
                        <p className="text-sm font-semibold dark:text-bakery-wheat">Venta General</p>
                        <p className="text-xs text-stone-400 dark:text-dark-muted">
                          {new Date(pedido.fecha_pedido).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold dark:text-bakery-wheat">${Number(pedido.total).toFixed(2)}</span>
                      <p className="text-[10px] uppercase font-bold text-emerald-500">Pagado</p>
                    </div>
                  </div>
                ))}
          </div>
        </div>

        {/* Estado de inventario */}
        <div className="bg-white dark:bg-dark-card rounded-2xl border border-bakery-wheat dark:border-dark-border shadow-sm p-6">
          <h3 className="text-lg font-semibold dark:text-bakery-wheat mb-6">Estado de Inventario</h3>
          <div className="space-y-6">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 animate-pulse">
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-32 bg-stone-200 dark:bg-dark-border rounded-full" />
                      <div className="h-1.5 w-full bg-stone-100 dark:bg-dark-surface rounded-full" />
                    </div>
                    <div className="h-3 w-8 bg-stone-200 dark:bg-dark-border rounded-full" />
                  </div>
                ))
              : data?.productosTop.map((producto) => (
                  <div key={producto.id_producto} className="flex items-center gap-4">
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold dark:text-bakery-wheat">{producto.nombre}</h4>
                      <div className="w-full bg-stone-100 dark:bg-dark-border h-1.5 rounded-full mt-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${producto.stock < 10 ? 'bg-rose-500' : 'bg-bakery-gold'}`}
                          style={{ width: `${Math.min((producto.stock / 50) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-stone-500 dark:text-dark-muted">{producto.stock} u.</span>
                  </div>
                ))}
          </div>
        </div>

      </div>
    </div>
  );
};
