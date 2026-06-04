import React, { useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, Loader2, Package, Users, ShoppingBag, Layers, Truck, ArrowRight } from 'lucide-react';
import { useSearch, SearchResult, SearchCategory, CATEGORY_LABELS } from '../../context/SearchContext';

const CATEGORY_ICONS: Record<SearchCategory, React.ElementType> = {
  productos: Package,
  clientes: Users,
  pedidos: ShoppingBag,
  insumos: Layers,
  proveedores: Truck,
};

const BADGE_COLORS: Record<string, string> = {
  rose: 'bg-rose-100 text-rose-600',
  emerald: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
};

interface GlobalSearchProps {
  onNavigate: (view: string) => void;
}

function groupByCategory(results: SearchResult[]): [SearchCategory, SearchResult[]][] {
  const map = new Map<SearchCategory, SearchResult[]>();
  for (const r of results) {
    if (!map.has(r.category)) map.set(r.category, []);
    map.get(r.category)!.push(r);
  }
  return Array.from(map.entries());
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ onNavigate }) => {
  const { query, setQuery, results, isOpen, setIsOpen, isLoading, clear } = useSearch();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [setIsOpen]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { clear(); inputRef.current?.blur(); }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [clear]);

  // Global shortcut: Ctrl+K / Cmd+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const handleSelect = useCallback((result: SearchResult) => {
    onNavigate(result.navigateTo);
    clear();
    inputRef.current?.blur();
  }, [onNavigate, clear]);

  const grouped = groupByCategory(results);
  const hasResults = results.length > 0;

  return (
    <div ref={containerRef} className="relative hidden sm:block">
      {/* Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (results.length > 0) setIsOpen(true); }}
          placeholder="Buscar… (Ctrl+K)"
          className="bg-stone-100 dark:bg-dark-card dark:text-bakery-wheat dark:placeholder-dark-muted border-none rounded-full py-2 pl-10 pr-9 text-sm focus:ring-2 focus:ring-bakery-gold/30 transition-all w-64 focus:w-80 outline-none"
        />
        {query && (
          <button
            onClick={clear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-bakery-wheat transition-colors"
          >
            {isLoading
              ? <Loader2 size={15} className="animate-spin" />
              : <X size={15} />}
          </button>
        )}
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && query.trim().length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full mt-2 right-0 w-[420px] bg-white dark:bg-dark-card rounded-2xl shadow-2xl border border-stone-100 dark:border-dark-border overflow-hidden z-50"
          >
            {isLoading && !hasResults && (
              <div className="flex items-center gap-3 px-5 py-4 text-stone-400 dark:text-dark-muted text-sm">
                <Loader2 size={16} className="animate-spin" />
                Buscando...
              </div>
            )}

            {!isLoading && !hasResults && (
              <div className="px-5 py-6 text-center">
                <p className="text-stone-400 dark:text-dark-muted text-sm">No se encontraron resultados para</p>
                <p className="font-bold text-stone-600 dark:text-bakery-wheat mt-1">"{query}"</p>
              </div>
            )}

            {hasResults && (
              <div className="max-h-[440px] overflow-y-auto divide-y divide-stone-50 dark:divide-dark-border">
                {grouped.map(([category, items]) => {
                  const Icon = CATEGORY_ICONS[category];
                  return (
                    <div key={category}>
                      {/* Category header */}
                      <div className="flex items-center gap-2 px-4 py-2 bg-stone-50 dark:bg-dark-surface sticky top-0">
                        <Icon size={13} className="text-bakery-gold" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 dark:text-dark-muted">
                          {CATEGORY_LABELS[category]}
                        </span>
                        <span className="ml-auto text-[10px] text-stone-300 dark:text-dark-border font-bold">
                          {items.length}
                        </span>
                      </div>

                      {/* Items */}
                      {items.slice(0, 5).map((result) => (
                        <button
                          key={result.id}
                          onClick={() => handleSelect(result)}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-bakery-gold/5 dark:hover:bg-dark-surface transition-colors text-left group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-bakery-gold/10 flex items-center justify-center shrink-0">
                            <Icon size={15} className="text-bakery-gold" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-stone-800 dark:text-bakery-wheat truncate">
                              {result.title}
                            </p>
                            {result.subtitle && (
                              <p className="text-xs text-stone-400 dark:text-dark-muted truncate mt-0.5">
                                {result.subtitle}
                              </p>
                            )}
                          </div>
                          {result.badge && (
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${BADGE_COLORS[result.badgeColor ?? 'emerald'] ?? 'bg-stone-100 text-stone-600'}`}>
                              {result.badge}
                            </span>
                          )}
                          <ArrowRight size={14} className="text-stone-300 dark:text-dark-border group-hover:text-bakery-gold transition-colors shrink-0" />
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Footer hint */}
            {hasResults && (
              <div className="px-4 py-2.5 border-t border-stone-100 dark:border-dark-border flex items-center gap-3 text-[11px] text-stone-300 dark:text-dark-muted">
                <span><kbd className="font-mono bg-stone-100 dark:bg-dark-surface px-1.5 py-0.5 rounded text-stone-400">↵</kbd> Ir a la sección</span>
                <span><kbd className="font-mono bg-stone-100 dark:bg-dark-surface px-1.5 py-0.5 rounded text-stone-400">Esc</kbd> Cerrar</span>
                <span className="ml-auto">{results.length} resultado{results.length !== 1 ? 's' : ''}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
