import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import FormInput from '../components/FormInput';
import PageHeader from '../components/PageHeader';
import { Save } from 'lucide-react';

const groupes = ['Inconnu', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const formVide = { dateNaissance: '', telephone: '', groupeSanguin: 'Inconnu', allergies: '', antecedents: '' };

// Une seule page pour 2 usages :
//  - /dossier                     => le patient modifie SON dossier
//  - /patients/:patientId/dossier => le médecin/admin consulte en lecture seule
export default function DossierMedical() {
  const { patientId } = useParams();
  const lectureSeule = Boolean(patientId);

  const [form, setForm] = useState(formVide);
  const [nomPatient, setNomPatient] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const url = lectureSeule ? `/dossiers/patient/${patientId}` : '/dossiers/me';
    api
      .get(url)
      .then((res) => {
        const d = res.data;
        setNomPatient(d.patient?.nom || '');
        setForm({
          dateNaissance: d.dateNaissance ? d.dateNaissance.slice(0, 10) : '',
          telephone: d.telephone || '',
          groupeSanguin: d.groupeSanguin || 'Inconnu',
          allergies: (d.allergies || []).join(', '), // tableau => texte "a, b, c"
          antecedents: d.antecedents || '',
        });
      })
      .catch((err) => {
        // 404 pour le patient = pas encore de dossier => formulaire vide, pas une erreur
        if (!(err.response?.status === 404 && !lectureSeule)) setError(getErrorMessage(err));
      })
      .finally(() => setLoading(false));
  }, [patientId, lectureSeule]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Validation côté client : tous les champs sont obligatoires
  const valider = () => {
    const manquants = [];
    if (!form.dateNaissance) manquants.push('date de naissance');
    if (!form.telephone.trim()) manquants.push('téléphone');
    if (form.groupeSanguin === 'Inconnu') manquants.push('groupe sanguin');
    if (!form.allergies.trim()) manquants.push('allergies (écrivez "Aucune" si vous n\'en avez pas)');
    if (!form.antecedents.trim()) manquants.push('antécédents (écrivez "Aucun" si besoin)');
    if (manquants.length > 0) return `Champs obligatoires manquants : ${manquants.join(', ')}`;

    if (!/^[0-9+\s]{8,15}$/.test(form.telephone)) return 'Numéro de téléphone invalide (8 chiffres minimum)';
    if (new Date(form.dateNaissance) > new Date()) return 'La date de naissance ne peut pas être dans le futur';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    const erreur = valider();
    if (erreur) return setError(erreur);

    setError('');
    try {
      await api.put('/dossiers/me', {
        ...form,
        // texte "a, b, c" => tableau ['a', 'b', 'c']
        allergies: form.allergies
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean),
      });
      setSuccess('Dossier enregistré avec succès');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <PageHeader
        title={lectureSeule ? `Dossier médical — ${nomPatient}` : 'Mon dossier médical'}
        subtitle={
          lectureSeule ? 'Consultation en lecture seule' : 'Ces informations aident votre médecin à mieux vous soigner.'
        }
      />
      <div className="card form-card">
        <Alert message={error} />
        <Alert type="success" message={success} />

        {/* fieldset disabled => tous les champs deviennent non modifiables en lecture seule */}
        <form onSubmit={handleSubmit} noValidate>
          <fieldset disabled={lectureSeule}>
            <div className="form-grid">
              <FormInput
                label="Date de naissance *"
                id="dateNaissance"
                type="date"
                name="dateNaissance"
                value={form.dateNaissance}
                onChange={handleChange}
              />
              <FormInput
                label="Téléphone *"
                id="telephone"
                name="telephone"
                value={form.telephone}
                onChange={handleChange}
                placeholder="Ex : 22 123 456"
              />
              <div className="form-group">
                <label htmlFor="groupeSanguin">Groupe sanguin *</label>
                <select id="groupeSanguin" name="groupeSanguin" value={form.groupeSanguin} onChange={handleChange}>
                  {groupes.map((g) => (
                    <option key={g} value={g}>
                      {g === 'Inconnu' ? '-- Choisir --' : g}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <FormInput
              label="Allergies * (séparées par des virgules)"
              id="allergies"
              name="allergies"
              value={form.allergies}
              onChange={handleChange}
              placeholder='Ex : Pénicilline, Pollen — ou "Aucune"'
            />
            <div className="form-group">
              <label htmlFor="antecedents">Antécédents *</label>
              <textarea id="antecedents" name="antecedents" rows="3" value={form.antecedents} onChange={handleChange} />
            </div>
            {!lectureSeule && (
              <div className="form-footer">
                <button className="btn btn-primary">
                  <Save size={18} /> Enregistrer
                </button>
              </div>
            )}
          </fieldset>
        </form>
      </div>
    </>
  );
}
