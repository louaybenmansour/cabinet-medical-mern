import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import useFetch from '../hooks/useFetch';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import FormInput from '../components/FormInput';
import PageHeader from '../components/PageHeader';
import { CalendarCheck } from 'lucide-react';

export default function NouveauRendezVous() {
  // les services arrivent avec leurs médecins grâce au populate() du backend
  const { data, loading, error } = useFetch('/services');
  const services = data || [];
  const [form, setForm] = useState({ medecin: '', service: '', date: '', motif: '' });
  const [submitError, setSubmitError] = useState('');
  const navigate = useNavigate();

  // On construit la liste des médecins (sans doublon) à partir des services.
  // Chaque médecin garde la liste de SES services (relation N:N vue côté médecin).
  const medecinsParId = {};
  services.forEach((s) => {
    s.medecins.forEach((m) => {
      if (!medecinsParId[m._id]) medecinsParId[m._id] = { ...m, services: [] };
      medecinsParId[m._id].services.push({ _id: s._id, nom: s.nom });
    });
  });
  const medecins = Object.values(medecinsParId);
  const servicesDuMedecin = form.medecin ? medecinsParId[form.medecin]?.services || [] : [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'medecin') {
      // si le médecin n'a qu'un seul service, on le sélectionne automatiquement
      const sesServices = medecinsParId[value]?.services || [];
      setForm({ ...form, medecin: value, service: sesServices.length === 1 ? sesServices[0]._id : '' });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  // Validation : tous les champs sont obligatoires
  const valider = () => {
    const manquants = [];
    if (!form.medecin) manquants.push('médecin');
    if (!form.service) manquants.push('service');
    if (!form.date) manquants.push('date et heure');
    if (!form.motif.trim()) manquants.push('motif');
    if (manquants.length > 0) return `Champs obligatoires manquants : ${manquants.join(', ')}`;
    if (new Date(form.date) <= new Date()) return 'La date doit être dans le futur';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const erreur = valider();
    if (erreur) return setSubmitError(erreur);

    setSubmitError('');
    try {
      // datetime-local donne une heure locale : on la convertit en date ISO
      await api.post('/rendez-vous', { ...form, date: new Date(form.date).toISOString() });
      navigate('/rendez-vous');
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <PageHeader title="Prendre un rendez-vous" subtitle="Choisissez votre médecin, le service et un créneau." />
      <div className="card form-card">
        <Alert message={error || submitError} />
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="medecin">Médecin *</label>
              <select id="medecin" name="medecin" value={form.medecin} onChange={handleChange}>
                <option value="">-- Choisir un médecin --</option>
                {medecins.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.nom} {m.specialite && `(${m.specialite})`}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="service">Service *</label>
              <select id="service" name="service" value={form.service} onChange={handleChange} disabled={!form.medecin}>
                <option value="">-- Choisir un service --</option>
                {servicesDuMedecin.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <FormInput
            label="Date et heure *"
            id="date"
            type="datetime-local"
            name="date"
            value={form.date}
            onChange={handleChange}
          />
          <FormInput
            label="Motif *"
            id="motif"
            name="motif"
            value={form.motif}
            onChange={handleChange}
            placeholder="Ex : douleur thoracique"
          />

          <div className="form-footer">
            <button className="btn btn-primary">
              <CalendarCheck size={18} /> Réserver
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
