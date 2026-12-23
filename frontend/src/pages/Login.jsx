import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearError, loginUser } from '../store/authSlice';
import FormInput from '../components/FormInput';
import Alert from '../components/Alert';
import AuthLayout from '../components/AuthLayout';

export default function Login() {
  // useLocation : récupère le "state" envoyé par la page d'inscription
  const location = useLocation();
  const success = location.state?.success || '';

  // Formulaire contrôlé : la valeur des champs vient de l'état React local
  // (l'email est pré-rempli si on arrive depuis l'inscription)
  const [form, setForm] = useState({ email: location.state?.email || '', password: '' });

  // loading et error viennent du store Redux (gérés par le thunk loginUser)
  const { loading, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // à l'ouverture de la page, on efface une ancienne erreur de connexion
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Un seul handler pour tous les champs grâce à l'attribut "name"
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // empêche le rechargement de la page
    try {
      // unwrap() : renvoie le payload si succès, lève une erreur si "rejected"
      await dispatch(loginUser(form)).unwrap();
      navigate('/');
    } catch {
      // l'erreur est déjà enregistrée dans state.auth.error par le slice
    }
  };

  return (
    <AuthLayout title="Bon retour 👋" subtitle="Connectez-vous pour accéder à votre espace.">
      <Alert type="success" message={success && !error ? success : ''} />
      <Alert message={error} />
      <form onSubmit={handleSubmit}>
        <FormInput
          label="Email"
          id="email"
          placeholder="vous@exemple.com"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <FormInput
          label="Mot de passe"
          id="password"
          placeholder="••••••••"
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>
      <p className="auth-switch">
        Pas encore de compte ? <Link to="/register">Créer un compte</Link>
      </p>
    </AuthLayout>
  );
}
