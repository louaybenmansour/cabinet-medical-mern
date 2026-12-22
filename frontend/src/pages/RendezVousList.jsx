import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useSelector } from 'react-redux';
import useFetch from '../hooks/useFetch';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import StatutBadge from '../components/StatutBadge';
import { formatDate, statutLabels } from '../utils/format';

export default function RendezVousList() {
  const user = useSelector((state) => state.auth.user); // lecture du store Redux
  const [filtre, setFiltre] = useState('');
  const [actionError, setActionError] = useState('');

  // quand le filtre change, l'URL change => useFetch recharge automatiquement
  const url = filtre ? `/rendez-vous?statut=${filtre}` : '/rendez-vous';
  const { data, loading, error, refetch } = useFetch(url);
  const rdvs = data || [];

  const changerStatut = async (id, statut) => {
    setActionError('');
    try {
      await api.patch(`/rendez-vous/${id}/statut`, { statut });
      refetch();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const supprimer = async (id) => {
    if (!window.confirm('Supprimer ce rendez-vous ?')) return;
    try {
      await api.delete(`/rendez-vous/${id}`);
      refetch();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const actif = (r) => ['en_attente', 'confirme'].includes(r.statut);

  return (
    <div className="card">
      <div className="card-header">
        <h2>Rendez-vous</h2>
        <div className="row">
          <select value={filtre} onChange={(e) => setFiltre(e.target.value)}>
            <option value="">Tous les statuts</option>
            {Object.entries(statutLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          {user.role === 'patient' && (
            <Link to="/rendez-vous/nouveau" className="btn btn-primary">+ Nouveau</Link>
          )}
        </div>
      </div>

      <Alert message={error || actionError} />

      {loading ? (
        <Loader />
      ) : rdvs.length === 0 ? (
        <p className="muted">Aucun rendez-vous.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              {user.role !== 'patient' && <th>Patient</th>}
              {user.role !== 'medecin' && <th>Médecin</th>}
              <th>Service</th>
              <th>Motif</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rdvs.map((r) => (
              <tr key={r._id}>
                <td>{formatDate(r.date)}</td>
                {user.role !== 'patient' && <td>{r.patient?.nom}</td>}
                {user.role !== 'medecin' && <td>{r.medecin?.nom}</td>}
                <td>{r.service?.nom}</td>
                <td>{r.motif || '—'}</td>
                <td><StatutBadge statut={r.statut} /></td>
                <td className="actions">
                  {/* Les boutons affichés dépendent du rôle et du statut */}
                  {user.role === 'medecin' && r.statut === 'en_attente' && (
                    <button className="btn btn-sm btn-success" onClick={() => changerStatut(r._id, 'confirme')}>Confirmer</button>
                  )}
                  {/* le médecin peut rédiger l'ordonnance directement, confirmé ou non */}
                  {user.role === 'medecin' && actif(r) && (
                    <Link className="btn btn-sm btn-primary" to={`/ordonnances/nouvelle/${r._id}`}>Ordonnance</Link>
                  )}
                  {user.role !== 'patient' && r.patient && (
                    <Link className="btn btn-sm btn-light" to={`/patients/${r.patient._id}/dossier`}>Dossier</Link>
                  )}
                  {actif(r) && (
                    <button className="btn btn-sm btn-warning" onClick={() => changerStatut(r._id, 'annule')}>Annuler</button>
                  )}
                  {user.role === 'admin' && (
                    <button className="btn btn-sm btn-danger" onClick={() => supprimer(r._id)}>Supprimer</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
