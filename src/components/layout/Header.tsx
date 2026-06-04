import React from 'react';
import { Menu } from 'lucide-react';
import { GlobalSearch } from '../ui/GlobalSearch';

interface HeaderProps {
  title: string;
  toggleMobileMenu: () => void;
  onNavigate: (view: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ title, toggleMobileMenu, onNavigate }) => (
  <header className="flex items-center justify-between px-6 py-4 bg-white/80 dark:bg-dark-surface/90 backdrop-blur-md border-b border-bakery-wheat dark:border-dark-border sticky top-0 z-10 transition-colors duration-200">
    <div className="flex items-center gap-4">
      <button onClick={toggleMobileMenu} className="md:hidden p-2 hover:bg-stone-100 dark:hover:bg-dark-card rounded-lg">
        <Menu size={24} className="dark:text-bakery-wheat" />
      </button>
      <h2 className="text-xl font-semibold text-bakery-brown dark:text-bakery-wheat">{title}</h2>
    </div>

    <GlobalSearch onNavigate={onNavigate} />
  </header>
);
