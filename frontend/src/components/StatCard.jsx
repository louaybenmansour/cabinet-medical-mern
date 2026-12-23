// Carte de statistique : icône colorée + valeur + libellé
// "icon" reçoit un composant (ex : CalendarDays) — on l'utilise comme une balise <Icon />
export default function StatCard({ icon: Icon, value, label, tone = 'teal' }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon tone-${tone}`}>
        <Icon size={22} />
      </div>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
