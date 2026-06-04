import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';

// Layout Components
import { Navbar } from './components/layout/Navbar';
import { Header } from './components/layout/Header';
import { MobileMenu } from './components/layout/MobileMenu';
import { SearchProvider } from './context/SearchContext';

// Pages
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Inventory } from './pages/Inventory';
import { Suppliers } from './pages/Suppliers';
import { Clients } from './pages/Clients';
import { Orders } from './pages/Orders';
import { Settings } from './pages/Settings';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <Dashboard setActiveView={setActiveView} />;
      case 'products': return <Products />;
      case 'inventory': return <Inventory />;
      case 'suppliers': return <Suppliers />;
      case 'clients': return <Clients />;
      case 'orders': return <Orders />;
      case 'settings': return <Settings />;
      default: return <Dashboard setActiveView={setActiveView} />;
    }
  };

  const getTitle = () => {
    switch (activeView) {
      case 'dashboard': return 'Resumen General';
      case 'products': return 'Productos';
      case 'inventory': return 'Almacén de Insumos';
      case 'suppliers': return 'Gestión de Proveedores';
      case 'clients': return 'Base de Clientes';
      case 'orders': return 'Ventas y Pedidos';
      case 'settings': return 'Configuración';
      default: return 'Panel de Control';
    }
  };

  return (
    <SearchProvider>
      <div className="flex min-h-screen bg-bakery-cream dark:bg-dark-bg select-none transition-colors duration-200">
        <AnimatePresence>
          {isMobileMenuOpen && (
            <MobileMenu
              activeView={activeView}
              setActiveView={setActiveView}
              close={() => setIsMobileMenuOpen(false)}
            />
          )}
        </AnimatePresence>

        <Navbar activeView={activeView} setActiveView={setActiveView} toggleMobileMenu={() => setIsMobileMenuOpen(true)} />

        <main className="flex-1 overflow-x-hidden">
          <Header
            title={getTitle()}
            toggleMobileMenu={() => setIsMobileMenuOpen(true)}
            onNavigate={setActiveView}
          />

          <div className="max-w-7xl mx-auto pb-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderView()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Floating Action Bar for Mobile */}
        <div className="fixed bottom-6 right-6 md:hidden">
          <button className="w-14 h-14 bg-bakery-brown text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all">
            <Plus size={24} />
          </button>
        </div>
      </div>
    </SearchProvider>
  );
}
