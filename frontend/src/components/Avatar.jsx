// Cercle avec les initiales : "Salah Ben Ali" => "SB"
export default function Avatar({ nom = '' }) {
  const initiales = nom
    .replace(/^Dr\.?\s+/i, '') // on ignore le "Dr" devant le nom
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0].toUpperCase())
    .join('');

  return <div className="avatar">{initiales || '?'}</div>;
}
