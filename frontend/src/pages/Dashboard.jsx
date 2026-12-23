import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Building2,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  UserRound,
  Users,
} from 'lucide-react';
import useFetch from '../hooks/useFetch';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import StatutBadge from '../components/StatutBadge';

// Raccourcis affichés selon le rôle
const raccourcis = {
  patient: [
    { to: '/rendez-vous/nouveau', icon: CalendarPlus, label: 'Prendre un rendez-vous', tone: 'teal' },
    { to: '/dossier', icon: UserRound, label: 'Compléter mon dossier', tone: 'blue' },
    { to: '/ordonnances', icon: FileText, label: 'Mes ordonnances', tone: 'green' },
  ],
  medecin: [
    { to: '/rendez-vous', icon: CalendarDays, label: 'Mes rendez-vous', tone: 'teal' },
    { to: '/ordonnances', icon: FileText, label: 'Mes ordonnances', tone: 'green' },
  ],
  admin: [
    { to: '/admin/services', icon: Building2, label: 'Gérer les services', tone: 'teal' },
    { to: '/admin/utilisateurs', icon: Users, label: 'Gérer les utilisateurs', tone: 'blue' },
    { to: '/rendez-vous', icon: CalendarDays, label: 'Tous les rendez-vous', tone: 'amber' },
  ],
};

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

  const aujourdhui = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <PageHeader title={`Bonjour, ${user.nom} 👋`} subtitle={`Nous sommes ${aujourdhui}.`}>
        {user.role === 'patient' && (
          <Link to="/rendez-vous/nouveau" className="btn btn-primary">
            <CalendarPlus size={18} /> Prendre rendez-vous
          </Link>
        )}
      </PageHeader>

      <Alert message={error} />

      <div className="stats">
        <StatCard icon={CalendarDays} value={rdvs.length} label="Rendez-vous" tone="teal" />
        <StatCard icon={Clock} value={compter('en_attente')} label="En attente" tone="amber" />
        <StatCard icon={CheckCircle2} value={compter('confirme')} label="Confirmés" tone="blue" />
        <StatCard icon={ClipboardCheck} value={compter('termine')} label="Terminés" tone="green" />
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <h2>Prochains rendez-vous</h2>
            <Link to="/rendez-vous" className="small">
              Tout voir →
            </Link>
          </div>

          {prochains.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Aucun rendez-vous à venir"
              text="Vos prochains rendez-vous apparaîtront ici."
            />
          ) : (
            <ul className="upcoming">
              {prochains.map((r) => {
                const d = new Date(r.date);
                return (
                  <li key={r._id}>
                    <div className="date-chip">
                      <strong>{d.getDate()}</strong>
                      <span>{d.toLocaleDateString('fr-FR', { month: 'short' })}</span>
                    </div>
                    <div className="upcoming-info">
                      <strong>{user.role === 'patient' ? r.medecin?.nom : r.patient?.nom}</strong>
                      <br />
                      <small>
                        {d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · {r.service?.nom}
                        {r.motif && ` · ${r.motif}`}
                      </small>
                    </div>
                    <StatutBadge statut={r.statut} />
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Accès rapide</h2>
          </div>
          <div className="quick-actions">
            {raccourcis[user.role].map(({ to, icon: Icon, label, tone }) => (
              <Link key={to} to={to} className="quick-action">
                <span className={`stat-icon tone-${tone}`}>
                  <Icon size={18} />
                </span>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
