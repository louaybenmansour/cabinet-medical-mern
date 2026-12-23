import { AlertCircle, CheckCircle2 } from 'lucide-react';

// Message d'alerte réutilisable — n'affiche rien si le message est vide
export default function Alert({ type = 'error', message }) {
  if (!message) return null;
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div className={`alert alert-${type}`}>
      <Icon size={18} />
      <span>{message}</span>
    </div>
  );
}
