import { useState } from 'react';
import { useAppContext, getCategoryColor } from '../context/AppContext';
import { useAuthContext } from '../context/AuthContext';
import { Plus, Trash2, Edit2, Package, Tag, ArrowRight } from 'lucide-react';

export default function Products() {
  const { products, categories, suppliers, addProduct, updateProduct, removeProduct, addCategory, removeCategory } = useAppContext();
  const { currentUser } = useAuthContext();
  const [showForm, setShowForm] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  
  const initialFormState = { 
    name: '', category: categories[0] || '', supplierId: '', 
    unit: 'pezzi', purchaseUnit: 'casse', conversionFactor: 24, stock: 0, minStock: 0, price: 0 
  };
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [newCatName, setNewCatName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateProduct(editingId, formData, currentUser);
    } else {
      addProduct(formData, currentUser);
    }
    setFormData({ ...initialFormState, category: categories[0] || '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (product) => {
    setFormData({
      ...product,
      purchaseUnit: product.purchaseUnit || product.unit,
      conversionFactor: product.conversionFactor || 1,
      price: product.price || 0
    });
    setEditingId(product.id);
    setShowForm(true);
    setShowCategories(false);
  };

  const handleAddCategory = () => {
    if (newCatName.trim()) {
      addCategory(newCatName.trim(), currentUser);
      setNewCatName('');
    }
  };

  const getSupplierName = (id) => {
    const s = suppliers.find(s => s.id === id);
    return s ? s.name : 'Nessun fornitore';
  };

  const UNITA_MISURA = ['pezzi', 'litri', 'kg', 'bottiglie', 'casse', 'fusti', 'cartoni'];

  const [filterCategory, setFilterCategory] = useState('');
  const [filterSupplier, setFilterSupplier] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('nameAsc');

  const filteredProducts = products.filter(p => {
    const matchesCat = filterCategory ? p.category === filterCategory : true;
    const matchesSup = filterSupplier ? p.supplierId === filterSupplier : true;
    const matchesSearch = searchQuery ? p.name.toLowerCase().includes(searchQuery.toLowerCase()) : true;
    return matchesCat && matchesSup && matchesSearch;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'nameAsc': return a.name.localeCompare(b.name);
      case 'nameDesc': return b.name.localeCompare(a.name);
      case 'categoryAsc': return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
      case 'categoryDesc': return b.category.localeCompare(a.category) || a.name.localeCompare(b.name);
      case 'stockAsc': return a.stock - b.stock;
      case 'stockDesc': return b.stock - a.stock;
      case 'priceAsc': return (a.price || 0) - (b.price || 0);
      case 'priceDesc': return (b.price || 0) - (a.price || 0);
      default: return 0;
    }
  });

  return (
    <div className="animate-slide-in">
      <div style={{ position: 'sticky', top: '-1rem', zIndex: 10, background: 'var(--bg-color)', padding: '1rem 1rem 0.5rem 1rem', margin: '-1rem -1rem 1rem -1rem' }}>
        <div className="flex items-center justify-between" style={{ marginBottom: (!showForm && !showCategories && products.length > 0) ? '1rem' : '0' }}>
          <h2 style={{ margin: 0 }}>Anagrafica Prodotti</h2>
          <div className="flex gap-2">
            <button className="btn btn-outline btn-icon" onClick={() => { setShowCategories(!showCategories); setShowForm(false); }}>
              <Tag size={18} />
            </button>
            <button 
              className="btn btn-primary" 
              onClick={() => { setShowForm(!showForm); setShowCategories(false); setEditingId(null); setFormData({ ...initialFormState, category: categories[0] || '' }); }}
            >
              <Plus size={18} /> {showForm ? 'Annulla' : 'Nuovo'}
            </button>
          </div>
        </div>

        {!showForm && !showCategories && products.length > 0 && (
          <div className="card flex flex-col gap-2" style={{ padding: '0.75rem', marginBottom: 0, background: 'var(--surface)', boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex gap-2 mb-2">
              <input 
                type="text" 
                className="input w-full" 
                placeholder="Cerca prodotto..." 
                value={searchQuery} 
                onChange={e => setSearchQuery(e.target.value)} 
                style={{ padding: '0.5rem' }} 
              />
            </div>
            <div className="flex gap-2">
              <select className="input" value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={{ padding: '0.5rem', flex: 1 }}>
                <option value="">Tutte le categorie</option>
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <select className="input" value={filterSupplier} onChange={e => setFilterSupplier(e.target.value)} style={{ padding: '0.5rem', flex: 1 }}>
                <option value="">Tutti i fornitori</option>
                {suppliers.map(sup => <option key={sup.id} value={sup.id}>{sup.name}</option>)}
              </select>
            </div>
            <select className="input" value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding: '0.5rem' }}>
              <option value="nameAsc">Ordina per Nome (A-Z)</option>
              <option value="nameDesc">Ordina per Nome (Z-A)</option>
              <option value="categoryAsc">Categoria (A-Z)</option>
              <option value="categoryDesc">Categoria (Z-A)</option>
              <option value="stockAsc">Giacenza (Crescente)</option>
              <option value="stockDesc">Giacenza (Decrescente)</option>
              <option value="priceAsc">Prezzo (Crescente)</option>
              <option value="priceDesc">Prezzo (Decrescente)</option>
            </select>
          </div>
        )}
      </div>

      {showCategories && (
        <div className="card glass animate-slide-in">
          <h3>Gestione Categorie</h3>
          <div className="flex gap-2 mt-2 mb-4">
            <input className="input" value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="Nuova categoria..." />
            <button className="btn btn-primary" onClick={handleAddCategory}>Aggiungi</button>
          </div>
          <div className="flex flex-col gap-2">
            {categories.map(cat => (
              <div key={cat} className="flex justify-between items-center p-2" style={{ background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '4px', fontWeight: '500', fontSize: '0.9rem', background: getCategoryColor(cat).bg, color: getCategoryColor(cat).text, border: `1px solid ${getCategoryColor(cat).border}` }}>{cat}</span>
                <button className="btn btn-icon btn-ghost text-danger" onClick={() => removeCategory(cat, currentUser)}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="card animate-slide-in mb-4" style={{ background: 'var(--surface)' }}>
          <h3 style={{ margin: '0 0 1rem 0' }}>{editingId ? 'Modifica Prodotto' : 'Nuovo Prodotto'}</h3>
            
            <div className="input-group">
              <label>Nome Prodotto *</label>
              <input required className="input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Es. Coca Cola Vetro 33cl" />
            </div>
            
            <div className="grid-2">
              <div className="input-group">
                <label>Categoria *</label>
                <select required className="input" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Fornitore *</label>
                <select required className="input" value={formData.supplierId} onChange={e => setFormData({...formData, supplierId: e.target.value})}>
                  <option value="">Seleziona...</option>
                  {suppliers.map(sup => <option key={sup.id} value={sup.id}>{sup.name}</option>)}
                </select>
              </div>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.02)', padding: '1rem', borderRadius: 'var(--radius)', marginBottom: '1rem', border: '1px solid var(--border)' }}>
              <h4 style={{ marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Configurazione Unità e Scorte</h4>
              <div className="grid-2">
                <div className="input-group">
                  <label>Unità Consumo (Stock)</label>
                  <select className="input" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})}>
                    {UNITA_MISURA.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label>Scorta Minima (in {formData.unit})</label>
                  <input type="number" min="0" className="input" value={formData.minStock} onChange={e => setFormData({...formData, minStock: parseInt(e.target.value, 10) || 0})} />
                </div>
              </div>
              
              <div className="grid-2 mt-2">
                <div className="input-group">
                  <label>Unità Acquisto (Ordine)</label>
                  <select className="input" value={formData.purchaseUnit} onChange={e => setFormData({...formData, purchaseUnit: e.target.value})}>
                    {UNITA_MISURA.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label>Fattore (1 {formData.purchaseUnit} = x {formData.unit})</label>
                  <input type="number" min="1" step="0.01" className="input" value={formData.conversionFactor} onChange={e => setFormData({...formData, conversionFactor: parseFloat(e.target.value) || 1})} />
                </div>
              </div>

              <div className="input-group mt-2">
                <label>Prezzo (per {formData.purchaseUnit}) €</label>
                <input type="number" min="0" step="0.01" className="input" value={formData.price} onChange={e => setFormData({...formData, price: parseFloat(e.target.value) || 0})} />
              </div>
            </div>

            <div className="input-group">
              <label>Giacenza Iniziale (in {formData.unit})</label>
              <input type="number" min="0" className="input" value={formData.stock} onChange={e => setFormData({...formData, stock: parseInt(e.target.value, 10) || 0})} />
            </div>

            <div className="flex gap-2 mt-4">
              {editingId && (
                <button 
                  type="button" 
                  className="btn btn-outline text-danger" 
                  onClick={() => { removeProduct(editingId, currentUser); setEditingId(null); setShowForm(false); }} 
                  title="Elimina prodotto"
                  style={{ padding: '0.75rem' }}
                >
                  <Trash2 size={20} />
                </button>
              )}
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {editingId ? 'Aggiorna' : 'Salva'}
              </button>
            </div>
          </form>
      )}

      {/* Removed old search bar location */}

      <div className="mt-4">
        {filteredProducts.length === 0 ? (
          <div className="text-center text-muted mt-4">
            <Package size={48} className="mx-auto mb-2 opacity-50" />
            <p>Nessun prodotto trovato.</p>
          </div>
        ) : (
          filteredProducts.map(product => {
            const factor = Number(product.conversionFactor) || 1;
            const pUnit = product.purchaseUnit || product.unit;
            
            return (
              <div key={product.id} className="card flex justify-between items-center" style={{ padding: '0.75rem' }}>
                <div>
                  <h3 className="font-bold text-lg">{product.name}</h3>
                  <div className="text-xs text-muted mb-1 flex items-center">
                    <span style={{ 
                      display: 'inline-block', padding: '2px 6px', borderRadius: '4px', marginRight: '6px', fontWeight: '500',
                      background: getCategoryColor(product.category).bg, color: getCategoryColor(product.category).text, border: `1px solid ${getCategoryColor(product.category).border}`
                    }}>
                      {product.category}
                    </span>
                    {product.price > 0 && <span className="text-success font-bold">€ {Number(product.price).toFixed(2)}</span>}
                  </div>
                </div>
                <div className="flex gap-1 items-center">
                  <div className="text-center mr-2">
                    <div className="font-bold" style={{ color: product.stock <= product.minStock ? 'var(--warning)' : 'inherit' }}>{product.stock}</div>
                    <div className="text-xs text-muted">{product.unit}</div>
                  </div>
                  <button className="btn btn-icon btn-ghost" onClick={() => handleEdit(product)}>
                    <Edit2 size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
