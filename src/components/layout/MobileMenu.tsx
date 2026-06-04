import React from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  ShoppingBasket,
  Users,
  Truck,
  FileText,
  ChefHat,
  Package,
  Settings,
  X
} from 'lucide-react';

interface MobileMenuProps {
  activeView: string;
  setActiveView: (view: string) => void;
  close: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ activeView, setActiveView, close }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Productos', icon: ShoppingBasket },
    { id: 'inventory', label: 'Insumos', icon: Package },
    { id: 'suppliers', label: 'Proveedores', icon: Truck },
    { id: 'clients', label: 'Clientes', icon: Users },
    { id: 'orders', label: 'Pedidos', icon: FileText },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ];

  return (
    <motion.div
      initial={{ x: '-100%' }}
      animate={{ x: 0 }}
      exit={{ x: '-100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-0 z-50 bg-white dark:bg-dark-surface md:hidden transition-colors duration-200"
    >
      <div className="p-6 flex flex-col h-full">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-bakery-brown dark:text-bakery-wheat flex items-center gap-2">
            <ChefHat className="text-bakery-gold" />
            Panadería <span className="text-bakery-gold">D'Liz</span>
          </h1>
          <button onClick={close} className="p-2 hover:bg-stone-100 dark:hover:bg-dark-card rounded-lg dark:text-bakery-wheat">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveView(item.id);
                close();
              }}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-lg font-medium transition-all ${
                activeView === item.id
                  ? 'bg-bakery-gold text-white shadow-xl shadow-bakery-gold/20'
                  : 'text-stone-500 dark:text-dark-muted hover:bg-stone-50 dark:hover:bg-dark-card'
              }`}
            >
              <item.icon size={24} />
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </motion.div>
  );
};
