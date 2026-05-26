import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAuthContext } from '../context/AuthContext';
import { Plus, Trash2, Edit2, Users } from 'lucide-react';

export default function Suppliers() {
  const { suppliers, addSupplier, updateSupplier, removeSupplier } = useAppContext();
  const { currentUser } = useAuthContext();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', notes: '' });
  const [editingId, setEditingId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateSupplier(editingId, formData, currentUser);
    } else {
      addSupplier(formData, currentUser);
    }
    setFormData({ name: '', email: '', phone: '', notes: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (supplier) => {
    setFormData(supplier);
    setEditingId(supplier.id);
    setShowForm(true);
  };

  return (
    <div className="animate-slide-in">
      <div className="flex items-center justify-between mb-4">
        <h2>Fornitori</h2>
        <button 
          className="btn btn-primary" 
          onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData({ name: '', email: '', phone: '', notes: '' }); }}
        >
          <Plus size={18} /> {showForm ? 'Annulla' : 'Nuovo'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card glass animate-slide-in">
          <div className="input-group">
            <label>Nome Fornitore *</label>
            <input required className="input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Es. Rossi Bevande SpA" />
          </div>
          <div className="input-group">
            <label>Email</label>
            <input type="email" className="input" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="ordini@rossi.it" />
          </div>
          <div className="input-group">
            <label>Telefono</label>
            <input type="tel" className="input" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="02 1234567" />
          </div>
          <div className="input-group">
            <label>Note</label>
            <input className="input" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="Consegna il martedì" />
          </div>
          <button type="submit" className="btn btn-primary w-full mt-4" style={{ width: '100%' }}>
            {editingId ? 'Aggiorna Fornitore' : 'Salva Fornitore'}
          </button>
        </form>
      )}

      <div className="mt-4">
        {suppliers.length === 0 ? (
          <div className="text-center text-muted mt-4">
            <Users size={48} className="mx-auto mb-2 opacity-50" />
            <p>Nessun fornitore presente.</p>
          </div>
        ) : (
          suppliers.map(supplier => (
            <div key={supplier.id} className="card flex justify-between items-center">
              <div>
                <h3 className="font-bold">{supplier.name}</h3>
                {supplier.phone && <div className="text-sm text-muted">Tel: {supplier.phone}</div>}
                {supplier.email && <div className="text-sm text-muted">Email: {supplier.email}</div>}
              </div>
              <div className="flex gap-2">
                <button className="btn btn-icon btn-ghost" onClick={() => handleEdit(supplier)}>
                  <Edit2 size={18} />
                </button>
                <button className="btn btn-icon btn-ghost text-danger" onClick={() => removeSupplier(supplier.id, currentUser)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
