import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import useFetch from '../hooks/useFetch';
import FormInput from '../components/FormInput';
import Alert from '../components/Alert';
import AuthLayout from '../components/AuthLayout';
import { Stethoscope, UserRound } from 'lucide-react';

const formVide = { nom: '', email: '', password: '', confirm: '', role: 'patient', specialite: '', services: [] };

export default function Register() {
  const [form, setForm] = useState(formVide);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  // liste publique des services (pour qu'un médecin choisisse où il travaille)
  const { data: servicesData } = useFetch('/services/liste');
  const services = servicesData || [];

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Case à cocher : ajoute ou retire un service du tableau
  const toggleService = (id) => {
    const dejaLa = form.services.includes(id);
    setForm({
      ...form,
      services: dejaLa ? form.services.filter((s) => s !== id) : [...form.services, id],
    });
  };

  // Validation côté client : renvoie un message d'erreur ou '' si tout est bon
  const valider = () => {
    const manquants = [];
    if (!form.nom.trim()) manquants.push('nom');
    if (!form.email.trim()) manquants.push('email');
    if (!form.password) manquants.push('mot de passe');
    if (!form.confirm) manquants.push('confirmation');
    if (form.role === 'medecin' && !form.specialite.trim()) manquants.push('spécialité');
    if (form.role === 'medecin' && form.services.length === 0) manquants.push('au moins un service');
    if (manquants.length > 0) return `Champs obligatoires manquants : ${manquants.join(', ')}`;

    if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Email invalide';
    if (form.password.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
    if (form.password !== form.confirm) return 'Les mots de passe ne correspondent pas';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const erreur = valider();
    if (erreur) return setError(erreur);

    setError('');
    setLoading(true);
    try {
      const { nom, email, password, role, specialite, services } = form;
      await api.post('/auth/register', { nom, email, password, role, specialite, services });
      // pas de connexion automatique : on envoie vers /login avec un message de succès
      navigate('/login', {
        state: { success: 'Compte créé avec succès ! Connectez-vous.', email },
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Créer un compte" subtitle="Rejoignez le cabinet en tant que patient ou médecin.">
      <Alert message={error} />
      {/* noValidate : on gère nous-mêmes les messages d'erreur */}
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label>Je suis</label>
          <div className="role-choice">
            <label className={`role-option ${form.role === 'patient' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="role"
                value="patient"
                checked={form.role === 'patient'}
                onChange={handleChange}
              />
              <UserRound size={22} />
              Patient
            </label>
            <label className={`role-option ${form.role === 'medecin' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="role"
                value="medecin"
                checked={form.role === 'medecin'}
                onChange={handleChange}
              />
              <Stethoscope size={22} />
              Médecin
            </label>
          </div>
        </div>

        <FormInput label="Nom complet *" id="nom" name="nom" value={form.nom} onChange={handleChange} />
        {form.role === 'medecin' && (
          <>
            <FormInput
              label="Spécialité *"
              id="specialite"
              name="specialite"
              value={form.specialite}
              onChange={handleChange}
              placeholder="Ex : Cardiologue"
            />
            <div className="form-group">
              <label>Services où je travaille *</label>
              <div className="checkbox-list">
                {services.map((s) => (
                  <label key={s._id} className="checkbox">
                    <input
                      type="checkbox"
                      checked={form.services.includes(s._id)}
                      onChange={() => toggleService(s._id)}
                    />
                    {s.nom}
                  </label>
                ))}
              </div>
            </div>
          </>
        )}
        <FormInput
          label="Email *"
          id="email"
          placeholder="vous@exemple.com"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
        />
        <div className="form-grid">
          <FormInput
            label="Mot de passe *"
            id="password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="6 caractères min."
          />
          <FormInput
            label="Confirmation *"
            id="confirm"
            type="password"
            name="confirm"
            value={form.confirm}
            onChange={handleChange}
            placeholder="••••••••"
          />
        </div>

        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Création...' : "S'inscrire"}
        </button>
      </form>
      <p className="auth-switch">
        Déjà inscrit ? <Link to="/login">Se connecter</Link>
      </p>
    </AuthLayout>
  );
}
