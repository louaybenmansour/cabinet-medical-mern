import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import useFetch from '../hooks/useFetch';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import { formatDate } from '../utils/format';
import PageHeader from '../components/PageHeader';
import { Plus, Save, X } from 'lucide-react';

const ligneVide = { nom: '', posologie: '', duree: '' };

export default function NouvelleOrdonnance() {
  const { rdvId } = useParams(); // id du rendez-vous dans l'URL
  const { data: rdv, loading, error } = useFetch(`/rendez-vous/${rdvId}`);
  const [medicaments, setMedicaments] = useState([{ ...ligneVide }]);
  const [notes, setNotes] = useState('');
  const [submitError, setSubmitError] = useState('');
  const navigate = useNavigate();

  // Formulaire contrôlé dynamique : on modifie une ligne précise du tableau
  const changerLigne = (index, champ, valeur) => {
    const copie = medicaments.map((m, i) => (i === index ? { ...m, [champ]: valeur } : m));
    setMedicaments(copie);
  };
  const ajouterLigne = () => setMedicaments([...medicaments, { ...ligneVide }]);
  const retirerLigne = (index) => setMedicaments(medicaments.filter((_, i) => i !== index));

  // Validation : chaque médicament doit avoir nom, posologie et durée + notes obligatoires
  const valider = () => {
    for (let i = 0; i < medicaments.length; i++) {
      const m = medicaments[i];
      if (!m.nom.trim() || !m.posologie.trim() || !m.duree.trim()) {
        return `Médicament n°${i + 1} : nom, posologie et durée sont obligatoires`;
      }
    }
    if (!notes.trim()) return 'Les notes sont obligatoires';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const erreur = valider();
    if (erreur) return setSubmitError(erreur);

    setSubmitError('');
    try {
      await api.post('/ordonnances', { rendezVous: rdvId, medicaments, notes });
      navigate('/ordonnances');
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;
  if (error) return <Alert message={error} />;

  return (
    <>
      <PageHeader
        title="Nouvelle ordonnance"
        subtitle={`Patient : ${rdv.patient?.nom} — rendez-vous du ${formatDate(rdv.date)}`}
      />
      <div className="card form-card">
        <Alert message={submitError} />

        <form onSubmit={handleSubmit} noValidate>
          <p className="form-section-title">Médicaments *</p>
          {medicaments.map((m, index) => (
            <div className="med-row" key={index}>
              <input
                placeholder="Médicament *"
                value={m.nom}
                onChange={(e) => changerLigne(index, 'nom', e.target.value)}
              />
              <input
                placeholder="Posologie * (ex : 1 cp matin et soir)"
                value={m.posologie}
                onChange={(e) => changerLigne(index, 'posologie', e.target.value)}
              />
              <input
                placeholder="Durée * (ex : 7 jours)"
                value={m.duree}
                onChange={(e) => changerLigne(index, 'duree', e.target.value)}
              />
              {medicaments.length > 1 && (
                <button type="button" className="btn btn-ghost" onClick={() => retirerLigne(index)} title="Retirer">
                  <X size={18} />
                </button>
              )}
            </div>
          ))}
          <button type="button" className="btn btn-light btn-sm" onClick={ajouterLigne} style={{ marginBottom: 20 }}>
            <Plus size={16} /> Ajouter un médicament
          </button>

          <div className="form-group">
            <label htmlFor="notes">Notes *</label>
            <textarea id="notes" rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="form-footer">
            <button className="btn btn-primary">
              <Save size={18} /> Enregistrer l'ordonnance
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
