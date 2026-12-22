export const formatDate = (date) =>
  new Date(date).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

export const statutLabels = {
  en_attente: 'En attente',
  confirme: 'Confirmé',
  annule: 'Annulé',
  termine: 'Terminé',
};
