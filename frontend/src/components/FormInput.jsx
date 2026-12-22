// Champ de formulaire réutilisable : label + input (les autres props sont transmises à l'input)
export default function FormInput({ label, id, ...props }) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <input id={id} {...props} />
    </div>
  );
}
