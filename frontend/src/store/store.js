import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';

// Le store Redux : un seul objet qui contient tout l'état global de l'application
export const store = configureStore({
  reducer: {
    auth: authReducer, // state.auth = { user, loading, error }
  },
});

// Persistance de la session : à chaque changement du store, on synchronise localStorage.
// (les reducers restent "purs" : aucun effet de bord à l'intérieur)
store.subscribe(() => {
  const { user } = store.getState().auth;
  if (user) localStorage.setItem('user', JSON.stringify(user));
  else localStorage.removeItem('user');
});
