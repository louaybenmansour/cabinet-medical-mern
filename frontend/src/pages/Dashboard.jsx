import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useFetch from '../hooks/useFetch';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import StatutBadge from '../components/StatutBadge';
import { formatDate } from '../utils/format';

export default function Dashboard() {
  const user = useSelector((state) => state.auth.user); // lecture du store Redux
  const { data, loading, error } = useFetch('/rendez-vous');
  const rdvs = data || []; // tableau vide si erreur

  if (loading) return <Loader />;

  // Statistiques calculées à partir de la liste des rendez-vous
  const compter = (statut) => rdvs.filter((r) => r.statut === statut).length;
  const prochains = rdvs
    .filter((r) => ['en_attente', 'confirme'].includes(r.statut) && new Date(r.date) > new Date())
    .slice(0, 5);

  return (
    <div>
      <h1>Bonjour, {user.nom} 👋</h1>
      <Alert message={error} />

      <div className="stats">
        <div className="stat"><strong>{rdvs.length}</strong><span>Rendez-vous</span></div>
        <div className="stat"><strong>{compter('en_attente')}</strong><span>En attente</span></div>
        <div className="stat"><strong>{compter('confirme')}</strong><span>Confirmés</span></div>
        <div className="stat"><strong>{compter('termine')}</strong><span>Terminés</span></div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Prochains rendez-vous</h2>
          {user.role === 'patient' && (
            <Link to="/rendez-vous/nouveau" className="btn btn-primary">+ Prendre rendez-vous</Link>
          )}
        </div>

        {prochains.length === 0 ? (
          <p className="muted">Aucun rendez-vous à venir.</p>
        ) : (
          <ul className="simple-list">
            {prochains.map((r) => (
              <li key={r._id}>
                <span>{formatDate(r.date)}</span>
                <span>
                  {user.role === 'patient' ? r.medecin?.nom : r.patient?.nom} — {r.service?.nom}
                </span>
                <StatutBadge statut={r.statut} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
