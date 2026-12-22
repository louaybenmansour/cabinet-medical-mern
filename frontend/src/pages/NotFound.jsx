import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="card auth-card">
      <h2>404 — Page introuvable</h2>
      <Link to="/" className="btn btn-primary">Retour à l'accueil</Link>
    </div>
  );
}
