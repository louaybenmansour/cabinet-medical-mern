import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';

export default function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout()); // envoie l'action au store => user = null
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <NavLink to="/" className="brand">🩺 Cabinet Médical</NavLink>

      {/* Affichage conditionnel : les liens dépendent du rôle */}
      {user && (
        <div className="nav-links">
          <NavLink to="/" end>Tableau de bord</NavLink>
          <NavLink to="/rendez-vous">Rendez-vous</NavLink>
          <NavLink to="/ordonnances">Ordonnances</NavLink>
          {user.role === 'patient' && <NavLink to="/dossier">Mon dossier</NavLink>}
          {user.role === 'admin' && (
            <>
              <NavLink to="/admin/services">Services</NavLink>
              <NavLink to="/admin/utilisateurs">Utilisateurs</NavLink>
            </>
          )}
        </div>
      )}

      <div className="nav-user">
        {user ? (
          <>
            <span>{user.nom} <small>({user.role})</small></span>
            <button className="btn btn-light" onClick={handleLogout}>Déconnexion</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Connexion</NavLink>
            <NavLink to="/register">Inscription</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
