import { useState } from 'react';
import { useAppContext, getCategoryColor } from '../context/AppContext';
import { useAuthContext } from '../context/AuthContext';
import { Plus, Minus, Search, AlertCircle, X, PackagePlus, PackageMinus } from 'lucide-react';

export default function StockManager() {
  const { products, updateStock, categories, suppliers } = useAppContext();
  const { currentUser } = useAuthContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterSupplier, setFilterSupplier] = useState('');
  const [sortBy, setSortBy] = useState('nameAsc');
  
  // { product, type: 'add' | 'remove', amount: string/number }
  const [pendingMove, setPendingMove] = useState(null);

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

  const handleMoveClick = (product, type) => {
    setPendingMove({ product, type, amount: '' });
  };

  const confirmMove = () => {
    if (pendingMove) {
      const amount = parseInt(pendingMove.amount, 10);
      if (!isNaN(amount) && amount > 0) {
        const delta = pendingMove.type === 'add' ? amount : -amount;
        updateStock(pendingMove.product.id, delta, currentUser);
      }
      setPendingMove(null);
    }
  };

  const cancelMove = () => {
    setPendingMove(null);
  };

  return (
    <div className="animate-slide-in">
      <div style={{ position: 'sticky', top: '-1rem', zIndex: 10, background: 'var(--bg-color)', padding: '1rem 1rem 0.5rem 1rem', margin: '-1rem -1rem 1rem -1rem' }}>
        <div className="flex items-center justify-between" style={{ marginBottom: (products.length > 0) ? '1rem' : '0' }}>
          <h2 style={{ margin: 0 }}>Gestione Stock</h2>
        </div>

        {products.length > 0 && (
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

      <div className="mt-4 flex flex-col gap-2">
        {filteredProducts.length === 0 ? (
          <p className="text-center text-muted mt-4">Nessun prodotto trovato.</p>
        ) : (
          filteredProducts.map(product => (
            <div key={product.id} className="card flex justify-between items-center" style={{ padding: '0.75rem', marginBottom: 0 }}>
              <div style={{ flex: 1, marginRight: '1rem' }}>
                <div className="font-bold text-sm">{product.name}</div>
                <div className="text-xs text-muted flex items-center mt-1">
                  <span style={{ 
                    display: 'inline-block', padding: '1px 4px', borderRadius: '4px', marginRight: '6px', fontSize: '0.7rem', fontWeight: '500',
                    background: getCategoryColor(product.category).bg, color: getCategoryColor(product.category).text, border: `1px solid ${getCategoryColor(product.category).border}`
                  }}>
                    {product.category}
                  </span>
                  <span>Min: {product.minStock} {product.unit}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2" style={{ background: 'var(--bg-color)', borderRadius: 'var(--radius)', padding: '4px' }}>
                <button 
                  className="btn btn-icon btn-ghost text-danger" 
                  onClick={() => handleMoveClick(product, 'remove')}
                  style={{ width: '32px', height: '32px' }}
                >
                  <Minus size={16} />
                </button>
                <div className="font-bold text-center" style={{ width: '40px', color: product.stock <= product.minStock ? 'var(--warning)' : 'inherit', fontSize: '1.1rem' }}>
                  {product.stock}
                </div>
                <button 
                  className="btn btn-icon btn-ghost text-success" 
                  onClick={() => handleMoveClick(product, 'add')}
                  style={{ width: '32px', height: '32px' }}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal di Movimentazione */}
      {pendingMove && (
        <div className="modal-backdrop animate-fade-in" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card glass animate-slide-in" style={{ width: '100%', maxWidth: '400px' }}>
            <div className={`flex items-center gap-3 mb-4 ${pendingMove.type === 'add' ? 'text-success' : 'text-danger'}`}>
              {pendingMove.type === 'add' ? <PackagePlus size={24} /> : <PackageMinus size={24} />}
              <h2 style={{ fontSize: '1.25rem', margin: 0, color: 'inherit' }}>
                {pendingMove.type === 'add' ? 'Aggiungi Stock' : 'Rimuovi Stock'}
              </h2>
            </div>
            
            <p className="mb-4">
              Prodotto: <strong>{pendingMove.product.name}</strong><br/>
              Stock attuale: {pendingMove.product.stock} {pendingMove.product.unit}
            </p>
            
            <div className="input-group mb-6">
              <label>Quantità da {pendingMove.type === 'add' ? 'aggiungere' : 'rimuovere'} (in {pendingMove.product.unit})</label>
              <input 
                type="number" 
                min="1"
                className="input" 
                autoFocus
                style={{ fontSize: '1.2rem', padding: '0.75rem' }}
                placeholder="Es. 5"
                value={pendingMove.amount}
                onChange={e => setPendingMove({...pendingMove, amount: e.target.value})}
                onKeyDown={e => e.key === 'Enter' && confirmMove()}
              />
            </div>

            <div className="flex gap-2">
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={cancelMove}>
                Annulla
              </button>
              <button 
                className={`btn ${pendingMove.type === 'add' ? 'btn-primary' : 'btn-danger'}`} 
                style={{ flex: 1 }} 
                onClick={confirmMove}
                disabled={!pendingMove.amount || isNaN(parseInt(pendingMove.amount, 10)) || parseInt(pendingMove.amount, 10) <= 0}
              >
                Conferma
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
