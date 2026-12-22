import axios from 'axios';

// Instance Axios avec l'URL de base de l'API (variable d'environnement Vite)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Intercepteur de REQUÊTE : ajoute automatiquement le token JWT à chaque appel
// (on lit localStorage, que le store Redux tient à jour via store.subscribe)
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Intercepteur de RÉPONSE : si le token est expiré/invalide (401), on déconnecte
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('user')) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Récupère le message d'erreur envoyé par le backend
export const getErrorMessage = (error) =>
  error.response?.data?.message || 'Une erreur est survenue, réessayez.';

export default api;
