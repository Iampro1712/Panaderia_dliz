import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

export type SearchCategory = 'productos' | 'clientes' | 'pedidos' | 'insumos' | 'proveedores';

export interface SearchResult {
  id: string;
  category: SearchCategory;
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  navigateTo: string;
}

interface SearchContextValue {
  query: string;
  setQuery: (q: string) => void;
  results: SearchResult[];
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
  isLoading: boolean;
  search: (q: string) => Promise<void>;
  clear: () => void;
}

const SearchContext = createContext<SearchContextValue | null>(null);

export const useSearch = () => {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error('useSearch must be used inside SearchProvider');
  return ctx;
};

const CATEGORY_LABELS: Record<SearchCategory, string> = {
  productos: 'Productos',
  clientes: 'Clientes',
  pedidos: 'Pedidos',
  insumos: 'Insumos',
  proveedores: 'Proveedores',
};

async function fetchAll(query: string): Promise<SearchResult[]> {
  const q = query.toLowerCase().trim();
  const results: SearchResult[] = [];

  const endpoints: { url: string; category: SearchCategory }[] = [
    { url: 'http://localhost:8000/productos/', category: 'productos' },
    { url: 'http://localhost:8000/clientes/', category: 'clientes' },
    { url: 'http://localhost:8000/ventas/', category: 'pedidos' },
    { url: 'http://localhost:8000/insumos/', category: 'insumos' },
    { url: 'http://localhost:8000/proveedores/', category: 'proveedores' },
  ];

  const responses = await Promise.allSettled(
    endpoints.map(({ url }) => fetch(url).then((r) => (r.ok ? r.json() : [])).catch(() => []))
  );

  responses.forEach((res, i) => {
    if (res.status !== 'fulfilled') return;
    const { category } = endpoints[i];
    const data: any[] = res.value;

    data.forEach((item: any) => {
      let title = '';
      let subtitle = '';
      let badge = '';
      let badgeColor = '';
      let id = '';

      if (category === 'productos') {
        title = item.nombre ?? '';
        subtitle = `Precio: $${item.precio ?? '—'}`;
        badge = item.stock != null ? `${item.stock} uds` : '';
        badgeColor = (item.stock ?? 0) < 10 ? 'rose' : 'emerald';
        id = String(item.id_producto ?? item.id ?? '');
      } else if (category === 'clientes') {
        title = item.nombre ?? '';
        subtitle = item.telefono ?? item.correo ?? '';
        id = String(item.id_cliente ?? item.id ?? '');
      } else if (category === 'pedidos') {
        const total = item.total ?? item.precio_total ?? 0;
        title = `Pedido #${item.id_venta ?? item.id ?? ''}`;
        subtitle = item.cliente_nombre ?? item.nombre_cliente ?? '';
        badge = `$${Number(total).toFixed(2)}`;
        badgeColor = 'amber';
        id = String(item.id_venta ?? item.id ?? '');
      } else if (category === 'insumos') {
        title = item.nombre ?? '';
        subtitle = `Stock: ${item.cantidad ?? '—'}`;
        badge = (item.cantidad ?? 0) < 10 ? 'Bajo' : 'OK';
        badgeColor = (item.cantidad ?? 0) < 10 ? 'rose' : 'emerald';
        id = String(item.id_insumos ?? item.id ?? '');
      } else if (category === 'proveedores') {
        title = item.nombre ?? '';
        subtitle = item.telefono ?? item.contacto ?? '';
        id = String(item.id_proveedor ?? item.id ?? '');
      }

      const searchable = `${title} ${subtitle}`.toLowerCase();
      if (title && searchable.includes(q)) {
        results.push({
          id: `${category}-${id}`,
          category,
          title,
          subtitle,
          badge,
          badgeColor,
          navigateTo: category === 'pedidos' ? 'orders'
            : category === 'insumos' ? 'inventory'
            : category === 'proveedores' ? 'suppliers'
            : category,
        });
      }
    });
  });

  return results.slice(0, 30);
}

export const SearchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [query, setQueryState] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback(async (q: string) => {
    if (!q.trim() || q.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }
    setIsLoading(true);
    setIsOpen(true);
    try {
      const data = await fetchAll(q);
      setResults(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setQuery = useCallback((q: string) => {
    setQueryState(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(q), 300);
  }, [search]);

  const clear = useCallback(() => {
    setQueryState('');
    setResults([]);
    setIsOpen(false);
    if (debounceRef.current) clearTimeout(debounceRef.current);
  }, []);

  return (
    <SearchContext.Provider value={{ query, setQuery, results, isOpen, setIsOpen, isLoading, search, clear }}>
      {children}
    </SearchContext.Provider>
  );
};

export { CATEGORY_LABELS };
