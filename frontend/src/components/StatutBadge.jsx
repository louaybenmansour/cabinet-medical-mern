import { statutLabels } from '../utils/format';

export default function StatutBadge({ statut }) {
  return <span className={`badge badge-${statut}`}>{statutLabels[statut]}</span>;
}
