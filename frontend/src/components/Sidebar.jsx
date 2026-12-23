import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  CalendarDays,
  FileText,
  LayoutDashboard,
  LogOut,
  Stethoscope,
  UserRound,
  Users,
  Building2,
} from 'lucide-react';
import { logout } from '../store/authSlice';
import Avatar from './Avatar';

const roleLabels = { admin: 'Administrateur', medecin: 'Médecin', patient: 'Patient' };

// Menu latéral : les liens affichés dépendent du rôle (affichage conditionnel)
export default function Sidebar({ open, onNavigate }) {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout()); // envoie l'action au store => user = null
    navigate('/login');
  };

  // NavLink ajoute automatiquement la classe "active" sur le lien de la page courante
  const lien = (to, Icon, label, end = false) => (
    <NavLink to={to} end={end} className="nav-link" onClick={onNavigate}>
      <Icon size={19} />
      {label}
    </NavLink>
  );

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-logo">
          <Stethoscope size={20} />
        </div>
        Cabinet Médical
      </div>

      <nav>
        <div className="nav-section">Menu</div>
        {lien('/', LayoutDashboard, 'Tableau de bord', true)}
        {lien('/rendez-vous', CalendarDays, 'Rendez-vous')}
        {lien('/ordonnances', FileText, 'Ordonnances')}
        {user.role === 'patient' && lien('/dossier', UserRound, 'Mon dossier')}

        {user.role === 'admin' && (
          <>
            <div className="nav-section">Administration</div>
            {lien('/admin/services', Building2, 'Services')}
            {lien('/admin/utilisateurs', Users, 'Utilisateurs')}
          </>
        )}
      </nav>

      <div className="sidebar-user">
        <Avatar nom={user.nom} />
        <div className="sidebar-user-info">
          <strong>{user.nom}</strong>
          <span className="muted small">{roleLabels[user.role]}</span>
        </div>
        <button className="btn btn-ghost" onClick={handleLogout} title="Déconnexion">
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
}
