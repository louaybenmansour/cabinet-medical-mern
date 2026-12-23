import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CalendarDays, CalendarPlus, Check, FileText, FolderOpen, Trash2, X } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import useFetch from '../hooks/useFetch';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import Avatar from '../components/Avatar';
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

  // Cellule "personne" : avatar + nom + info secondaire
  const personne = (p, info) => (
    <div className="person">
      <Avatar nom={p?.nom} />
      <div>
        <strong>{p?.nom}</strong>
        {info && <small>{info}</small>}
      </div>
    </div>
  );

  return (
    <>
      <PageHeader title="Rendez-vous" subtitle={`${rdvs.length} rendez-vous`}>
        <select className="filter-select" value={filtre} onChange={(e) => setFiltre(e.target.value)}>
          <option value="">Tous les statuts</option>
          {Object.entries(statutLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {user.role === 'patient' && (
          <Link to="/rendez-vous/nouveau" className="btn btn-primary">
            <CalendarPlus size={18} /> Nouveau
          </Link>
        )}
      </PageHeader>

      <Alert message={error || actionError} />

      <div className="card card-flush">
        {loading ? (
          <Loader />
        ) : rdvs.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Aucun rendez-vous"
            text="Aucun rendez-vous ne correspond à ce filtre."
          />
        ) : (
          <div className="table-wrap">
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
                    <td className="nowrap">
                      <strong>{formatDate(r.date)}</strong>
                    </td>
                    {user.role !== 'patient' && <td>{personne(r.patient, r.patient?.email)}</td>}
                    {user.role !== 'medecin' && <td>{personne(r.medecin, r.medecin?.specialite)}</td>}
                    <td>{r.service?.nom}</td>
                    <td className="muted">{r.motif || '—'}</td>
                    <td>
                      <StatutBadge statut={r.statut} />
                    </td>
                    <td>
                      <div className="actions">
                        {/* Les boutons affichés dépendent du rôle et du statut */}
                        {user.role === 'medecin' && r.statut === 'en_attente' && (
                          <button className="btn btn-sm btn-success" onClick={() => changerStatut(r._id, 'confirme')}>
                            <Check size={15} /> Confirmer
                          </button>
                        )}
                        {/* le médecin peut rédiger l'ordonnance directement, confirmé ou non */}
                        {user.role === 'medecin' && actif(r) && (
                          <Link className="btn btn-sm btn-primary" to={`/ordonnances/nouvelle/${r._id}`}>
                            <FileText size={15} /> Ordonnance
                          </Link>
                        )}
                        {user.role !== 'patient' && r.patient && (
                          <Link className="btn btn-sm btn-light" to={`/patients/${r.patient._id}/dossier`}>
                            <FolderOpen size={15} /> Dossier
                          </Link>
                        )}
                        {actif(r) && (
                          <button className="btn btn-sm btn-warning" onClick={() => changerStatut(r._id, 'annule')}>
                            <X size={15} /> Annuler
                          </button>
                        )}
                        {user.role === 'admin' && (
                          <button className="btn btn-sm btn-danger" onClick={() => supprimer(r._id)} title="Supprimer">
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
