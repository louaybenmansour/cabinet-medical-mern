// Message d'alerte réutilisable — n'affiche rien si le message est vide
export default function Alert({ type = 'error', message }) {
  if (!message) return null;
  return <div className={`alert alert-${type}`}>{message}</div>;
}
