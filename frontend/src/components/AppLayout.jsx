import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Stethoscope } from 'lucide-react';
import Sidebar from './Sidebar';

// Layout des pages connectées (route parente) : sidebar à gauche + page enfant à droite.
// Sur mobile, la sidebar s'ouvre avec le bouton menu (état local "menuOuvert").
export default function AppLayout() {
  const [menuOuvert, setMenuOuvert] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar open={menuOuvert} onNavigate={() => setMenuOuvert(false)} />
      <div className={`overlay ${menuOuvert ? 'show' : ''}`} onClick={() => setMenuOuvert(false)} />

      <header className="topbar">
        <button className="btn btn-light btn-sm" onClick={() => setMenuOuvert(true)} aria-label="Ouvrir le menu">
          <Menu size={18} />
        </button>
        <div className="brand">
          <div className="brand-logo">
            <Stethoscope size={18} />
          </div>
          Cabinet Médical
        </div>
      </header>

      {/* Outlet : emplacement où React Router affiche la page enfant (Dashboard, Rendez-vous...) */}
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
