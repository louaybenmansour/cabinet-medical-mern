import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="notfound">
      <div>
        <h1>404</h1>
        <p className="muted" style={{ margin: '8px 0 24px' }}>
          Cette page n'existe pas.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={18} /> Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}
