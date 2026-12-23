import { Navigate, Route, Routes } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import RendezVousList from './pages/RendezVousList';
import NouveauRendezVous from './pages/NouveauRendezVous';
import DossierMedical from './pages/DossierMedical';
import Ordonnances from './pages/Ordonnances';
import NouvelleOrdonnance from './pages/NouvelleOrdonnance';
import Services from './pages/admin/Services';
import Utilisateurs from './pages/admin/Utilisateurs';
import NotFound from './pages/NotFound';

export default function App() {
  const user = useSelector((state) => state.auth.user); // lecture du store Redux

  return (
    <Routes>
      {/* Pages publiques : si déjà connecté, on redirige vers l'accueil */}
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />

      {/* Route parente protégée : affiche la sidebar (AppLayout) + la page enfant via <Outlet /> */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {/* Pages privées (tous les rôles) */}
        <Route path="/" element={<Dashboard />} />
        <Route path="/rendez-vous" element={<RendezVousList />} />
        <Route path="/ordonnances" element={<Ordonnances />} />

        {/* Pages réservées à un rôle */}
        <Route
          path="/rendez-vous/nouveau"
          element={
            <ProtectedRoute roles={['patient']}>
              <NouveauRendezVous />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dossier"
          element={
            <ProtectedRoute roles={['patient']}>
              <DossierMedical />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients/:patientId/dossier"
          element={
            <ProtectedRoute roles={['medecin', 'admin']}>
              <DossierMedical />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ordonnances/nouvelle/:rdvId"
          element={
            <ProtectedRoute roles={['medecin']}>
              <NouvelleOrdonnance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services"
          element={
            <ProtectedRoute roles={['admin']}>
              <Services />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/utilisateurs"
          element={
            <ProtectedRoute roles={['admin']}>
              <Utilisateurs />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
