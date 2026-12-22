import { useState } from 'react';
import api, { getErrorMessage } from '../api/axios';
import { useSelector } from 'react-redux';
import useFetch from '../hooks/useFetch';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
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
    <div>
      <h1>Ordonnances</h1>
      <Alert message={error || actionError} />
      {ordonnances.length === 0 && <p className="muted">Aucune ordonnance.</p>}

      <div className="grid">
        {ordonnances.map((o) => (
          <div className="card" key={o._id}>
            <div className="card-header">
              <h3>{formatDate(o.createdAt)}</h3>
              {user.role !== 'patient' && (
                <button className="btn btn-sm btn-danger" onClick={() => supprimer(o._id)}>Supprimer</button>
              )}
            </div>
            <p><strong>Patient :</strong> {o.patient?.nom}</p>
            <p><strong>Médecin :</strong> {o.medecin?.nom} {o.medecin?.specialite && `(${o.medecin.specialite})`}</p>
            {o.rendezVous?.motif && <p><strong>Motif :</strong> {o.rendezVous.motif}</p>}
            <ul className="medicaments">
              {o.medicaments.map((m) => (
                <li key={m._id}>
                  💊 <strong>{m.nom}</strong> — {m.posologie} {m.duree && `pendant ${m.duree}`}
                </li>
              ))}
            </ul>
            {o.notes && <p className="muted">{o.notes}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
