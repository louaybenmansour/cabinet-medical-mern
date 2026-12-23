import { useState } from 'react';
import { useSelector } from 'react-redux';
import { CalendarDays, FileText, Pill, Stethoscope, Trash2, UserRound } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import useFetch from '../hooks/useFetch';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { formatDate } from '../utils/format';

export default function Ordonnances() {
  const user = useSelector((state) => state.auth.user); // lecture du store Redux
  const { data, loading, error, refetch } = useFetch('/ordonnances');
  const ordonnances = data || [];
  const [actionError, setActionError] = useState('');

  const supprimer = async (id) => {
    if (!window.confirm('Supprimer cette ordonnance ?')) return;
    try {
      await api.delete(`/ordonnances/${id}`);
      refetch();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <PageHeader
        title="Ordonnances"
        subtitle={
          user.role === 'patient' ? 'Les ordonnances rédigées par vos médecins' : `${ordonnances.length} ordonnance(s)`
        }
      />
      <Alert message={error || actionError} />

      {ordonnances.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FileText}
            title="Aucune ordonnance"
            text="Les ordonnances apparaîtront ici après une consultation."
          />
        </div>
      ) : (
        <div className="grid">
          {ordonnances.map((o) => (
            <div className="card" key={o._id}>
              <div className="card-header">
                <div className="row">
                  <div className="stat-icon tone-teal" style={{ width: 40, height: 40 }}>
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3>Ordonnance</h3>
                    <span className="muted small">{formatDate(o.createdAt)}</span>
                  </div>
                </div>
                {user.role !== 'patient' && (
                  <button className="btn btn-ghost" onClick={() => supprimer(o._id)} title="Supprimer">
                    <Trash2 size={18} />
                  </button>
                )}
              </div>

              <div className="prescription-meta">
                <span>
                  <UserRound size={16} /> {o.patient?.nom}
                </span>
                <span>
                  <Stethoscope size={16} /> {o.medecin?.nom} {o.medecin?.specialite && `· ${o.medecin.specialite}`}
                </span>
                {o.rendezVous?.motif && (
                  <span>
                    <CalendarDays size={16} /> {o.rendezVous.motif}
                  </span>
                )}
              </div>

              <ul className="medicaments">
                {o.medicaments.map((m) => (
                  <li key={m._id}>
                    <Pill size={16} />
                    <div>
                      <strong>{m.nom}</strong>
                      <small>
                        {m.posologie} · pendant {m.duree}
                      </small>
                    </div>
                  </li>
                ))}
              </ul>
              {o.notes && <p className="note">{o.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
