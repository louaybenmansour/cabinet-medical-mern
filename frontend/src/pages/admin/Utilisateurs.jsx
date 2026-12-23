import { useState } from 'react';
import api, { getErrorMessage } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import FormInput from '../../components/FormInput';
import PageHeader from '../../components/PageHeader';
import Avatar from '../../components/Avatar';
import { Trash2, UserPlus } from 'lucide-react';

const formVide = { nom: '', email: '', password: '', role: 'medecin', specialite: '' };

export default function Utilisateurs() {
  const [filtreRole, setFiltreRole] = useState('');
  const { data, loading, error, refetch } = useFetch(filtreRole ? `/users?role=${filtreRole}` : '/users');
  const users = data || [];

  const [form, setForm] = useState(formVide);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccess('');
    try {
      await api.post('/users', form);
      setSuccess(`Compte ${form.role} créé pour ${form.nom}`);
      setForm(formVide);
      refetch();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const supprimer = async (id) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    try {
      await api.delete(`/users/${id}`);
      refetch();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageHeader title="Utilisateurs" subtitle={`${users.length} compte(s)`}>
        <select className="filter-select" value={filtreRole} onChange={(e) => setFiltreRole(e.target.value)}>
          <option value="">Tous les rôles</option>
          <option value="admin">Admins</option>
          <option value="medecin">Médecins</option>
          <option value="patient">Patients</option>
        </select>
      </PageHeader>
      <div className="two-cols">
        <div className="card">
          <div className="card-header">
            <h2>Créer un compte</h2>
          </div>
          <Alert message={formError} />
          <Alert type="success" message={success} />
          <form onSubmit={handleSubmit}>
            <FormInput label="Nom" id="nom" name="nom" value={form.nom} onChange={handleChange} required />
            <FormInput
              label="Email"
              id="email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
            <FormInput
              label="Mot de passe"
              id="password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              minLength={6}
              required
            />
            <div className="form-group">
              <label htmlFor="role">Rôle</label>
              <select id="role" name="role" value={form.role} onChange={handleChange}>
                <option value="medecin">Médecin</option>
                <option value="admin">Admin</option>
                <option value="patient">Patient</option>
              </select>
            </div>
            {form.role === 'medecin' && (
              <FormInput
                label="Spécialité"
                id="specialite"
                name="specialite"
                value={form.specialite}
                onChange={handleChange}
              />
            )}
            <button className="btn btn-primary btn-block">
              <UserPlus size={18} /> Créer le compte
            </button>
          </form>
        </div>

        <div className="card card-flush">
          <Alert message={error} />
          {loading ? (
            <Loader />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Email</th>
                    <th>Rôle</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <div className="person">
                          <Avatar nom={u.nom} />
                          <div>
                            <strong>{u.nom}</strong>
                            {u.specialite && <small>{u.specialite}</small>}
                          </div>
                        </div>
                      </td>
                      <td className="muted">{u.email}</td>
                      <td>
                        <span className="badge badge-role">{u.role}</span>
                      </td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => supprimer(u._id)} title="Supprimer">
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
