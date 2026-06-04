import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingBasket, 
  Users, 
  Truck, 
  FileText, 
  Settings,
  ChefHat,
  Package
} from 'lucide-react';

interface NavbarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  toggleMobileMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeView, setActiveView }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Productos', icon: ShoppingBasket },
    { id: 'inventory', label: 'Insumos', icon: Package },
    { id: 'suppliers', label: 'Proveedores', icon: Truck },
    { id: 'clients', label: 'Clientes', icon: Users },
    { id: 'orders', label: 'Pedidos', icon: FileText },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-dark-surface border-r border-bakery-wheat dark:border-dark-border h-screen sticky top-0 overflow-y-auto transition-colors duration-200">
      <div className="p-8">
        <h1 className="text-2xl font-bold tracking-tight text-bakery-brown dark:text-bakery-wheat flex items-center gap-2">
          <ChefHat className="text-bakery-gold" />
          Panadería <span className="text-bakery-gold">D'Liz</span>
        </h1>
        <p className="text-xs text-stone-400 dark:text-dark-muted mt-1 uppercase tracking-widest font-medium">Gestión Artesanal</p>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeView === item.id
                ? 'bg-bakery-gold text-white shadow-lg shadow-bakery-gold/20'
                : 'text-stone-500 dark:text-dark-muted hover:bg-stone-50 dark:hover:bg-dark-card hover:text-bakery-brown dark:hover:text-bakery-wheat'
            }`}
          >
            <item.icon size={20} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-bakery-wheat dark:border-dark-border">
        <button
          onClick={() => setActiveView('settings')}
          className={`w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
            activeView === 'settings'
              ? 'bg-bakery-gold text-white shadow-lg shadow-bakery-gold/20'
              : 'text-stone-500 dark:text-dark-muted hover:bg-stone-50 dark:hover:bg-dark-card hover:text-bakery-brown dark:hover:text-bakery-wheat'
          }`}
        >
          <Settings size={18} />
          Configuración
        </button>
      </div>
    </aside>
  );
};
