import { useState } from 'react';
import api, { getErrorMessage } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import FormInput from '../../components/FormInput';
import PageHeader from '../../components/PageHeader';
import Avatar from '../../components/Avatar';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';

const formVide = { nom: '', description: '', medecins: [] };

export default function Services() {
  const { data, loading, error, refetch } = useFetch('/services');
  const { data: medecinsData } = useFetch('/users?role=medecin');
  const services = data || [];
  const medecins = medecinsData || [];

  const [form, setForm] = useState(formVide);
  const [editId, setEditId] = useState(null); // null = création, sinon = modification
  const [formError, setFormError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Case à cocher : ajoute ou retire l'id du médecin dans le tableau (relation N:N)
  const toggleMedecin = (id) => {
    const dejaLa = form.medecins.includes(id);
    setForm({
      ...form,
      medecins: dejaLa ? form.medecins.filter((m) => m !== id) : [...form.medecins, id],
    });
  };

  const commencerEdition = (s) => {
    setEditId(s._id);
    setForm({ nom: s.nom, description: s.description || '', medecins: s.medecins.map((m) => m._id) });
  };

  const annuler = () => {
    setEditId(null);
    setForm(formVide);
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      if (editId) await api.put(`/services/${editId}`, form);
      else await api.post('/services', form);
      annuler();
      refetch();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const supprimer = async (id) => {
    if (!window.confirm('Supprimer ce service ?')) return;
    try {
      await api.delete(`/services/${id}`);
      refetch();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Services"
        subtitle="Les services du cabinet et les médecins qui y travaillent (relation N:N)."
      />
      <div className="two-cols">
        <div className="card">
          <div className="card-header">
            <h2>{editId ? 'Modifier le service' : 'Nouveau service'}</h2>
          </div>
          <Alert message={formError} />
          <form onSubmit={handleSubmit}>
            <FormInput label="Nom" id="nom" name="nom" value={form.nom} onChange={handleChange} required />
            <FormInput
              label="Description"
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
            />
            <div className="form-group">
              <label>Médecins du service</label>
              {medecins.length === 0 && <p className="muted">Créez d'abord des médecins.</p>}
              <div className="checkbox-list">
                {medecins.map((m) => (
                  <label key={m._id} className="checkbox">
                    <input
                      type="checkbox"
                      checked={form.medecins.includes(m._id)}
                      onChange={() => toggleMedecin(m._id)}
                    />
                    {m.nom} {m.specialite && `(${m.specialite})`}
                  </label>
                ))}
              </div>
            </div>
            <div className="row">
              <button className="btn btn-primary">
              {editId ? <Save size={18} /> : <Plus size={18} />} {editId ? 'Enregistrer' : 'Créer le service'}
            </button>
              {editId && (
                <button type="button" className="btn btn-light" onClick={annuler}>
                  Annuler
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card card-flush">
          <div className="card-header">
            <h2>Liste des services</h2>
          </div>
          <Alert message={error} />
          {loading ? (
            <Loader />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Médecins</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s._id}>
                      <td>
                        <strong>{s.nom}</strong>
                        <br />
                        <small className="muted">{s.description}</small>
                      </td>
                      <td>
                        {s.medecins.length === 0 ? (
                          <span className="muted">—</span>
                        ) : (
                          <div className="row" style={{ flexWrap: 'wrap' }}>
                            {s.medecins.map((m) => (
                              <span key={m._id} className="person small">
                                <Avatar nom={m.nom} />
                                {m.nom}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="actions">
                          <button className="btn btn-sm btn-light" onClick={() => commencerEdition(s)}>
                            <Pencil size={15} /> Modifier
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => supprimer(s._id)} title="Supprimer">
                            <Trash2 size={15} />
                          </button>
                        </div>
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
