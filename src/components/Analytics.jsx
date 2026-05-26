import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Calendar, PackageSearch, Tag, ArrowLeft } from 'lucide-react';

export default function Analytics({ setActiveTab }) {
  const { products, activities } = useAppContext();
  const [timeframe, setTimeframe] = useState('30d');
  const [specificDate, setSpecificDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState('product'); // 'product' or 'category'
  const [searchQuery, setSearchQuery] = useState('');

  // Funzione filtro temporale
  const filterByTimeframe = (dateString) => {
    if (timeframe === 'all') return true;
    const date = new Date(dateString);
    const now = new Date();
    if (timeframe === '7d') return (now - date) <= 7 * 24 * 60 * 60 * 1000;
    if (timeframe === '30d') return (now - date) <= 30 * 24 * 60 * 60 * 1000;
    if (timeframe === 'month') return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    if (timeframe === 'specific') {
      const activityDate = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
      return activityDate === specificDate;
    }
    return true;
  };

  const filteredActivities = activities.filter(a => filterByTimeframe(a.timestamp));
  const consumptions = filteredActivities.filter(a => a.action === 'UPDATE_STOCK' && a.details.includes('rimosso'));

  // Calcolo Totali
  const totalValue = consumptions.reduce((acc, c) => acc + (c.metadata?.value || 0), 0);
  const totalUnits = consumptions.reduce((acc, c) => acc + Math.abs(c.metadata?.amount || 0), 0);

  // Dati per Prodotto
  const productData = {};
  consumptions.forEach(c => {
    if (c.metadata && c.metadata.productId) {
      const pid = c.metadata.productId;
      if (!productData[pid]) {
        // get category from products list
        const productInfo = products.find(p => p.id === pid);
        productData[pid] = { 
          name: c.metadata.productName, 
          amount: 0, 
          value: 0,
          category: productInfo ? productInfo.category : 'Sconosciuta'
        };
      }
      productData[pid].amount += Math.abs(c.metadata.amount);
      productData[pid].value += c.metadata.value;
    }
  });

  const sortedByProduct = Object.values(productData).sort((a, b) => b.amount - a.amount);

  // Dati per Categoria
  const categoryData = {};
  Object.values(productData).forEach(item => {
    const cat = item.category;
    if (!categoryData[cat]) {
      categoryData[cat] = { name: cat, amount: 0, value: 0 };
    }
    categoryData[cat].amount += item.amount;
    categoryData[cat].value += item.value;
  });

  const sortedByCategory = Object.values(categoryData).sort((a, b) => b.amount - a.amount);

  const filteredSortedByProduct = sortedByProduct.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSortedByCategory = sortedByCategory.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="animate-slide-in">
      <div className="flex items-center gap-3 mb-4">
        <button className="btn btn-icon btn-ghost" onClick={() => setActiveTab('dashboard')}>
          <ArrowLeft size={20} />
        </button>
        <h2 style={{ margin: 0 }}>Analisi Dettagliata</h2>
      </div>

      <div className="card mb-4" style={{ padding: '1rem' }}>
        <div className="flex justify-between items-center mb-3">
          <span className="font-bold text-muted">Filtro Periodo</span>
          <div className="flex items-center gap-2" style={{ background: 'var(--surface)', padding: '0.25rem 0.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <Calendar size={16} className="text-muted" />
            <select 
              className="text-sm font-bold" 
              style={{ border: 'none', background: 'transparent', outline: 'none' }}
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
            >
              <option value="7d">Ultimi 7 Giorni</option>
              <option value="30d">Ultimi 30 Giorni</option>
              <option value="month">Questo Mese</option>
              <option value="specific">Giorno Specifico</option>
              <option value="all">Sempre</option>
            </select>
          </div>
        </div>
        {timeframe === 'specific' && (
          <div className="flex justify-end mb-3">
            <input 
              type="date" 
              className="input text-sm" 
              value={specificDate} 
              onChange={(e) => setSpecificDate(e.target.value)} 
              style={{ padding: '0.25rem 0.5rem', flex: 1 }}
            />
          </div>
        )}
        <div className="flex justify-between items-end border-t pt-3" style={{ borderColor: 'var(--border)' }}>
          <div>
            <p className="text-muted text-sm mb-1">Totale Consumato</p>
            <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{totalUnits} pz</h3>
          </div>
          <div className="text-right">
            <p className="text-muted text-sm mb-1">Controvalore</p>
            <h3 className="text-danger" style={{ margin: 0, fontSize: '1.25rem' }}>€ {totalValue.toFixed(2)}</h3>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <button 
          className={`btn flex-1 ${viewMode === 'product' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setViewMode('product')}
          style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}
        >
          <PackageSearch size={18} />
          Per Prodotto
        </button>
        <button 
          className={`btn flex-1 ${viewMode === 'category' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setViewMode('category')}
          style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}
        >
          <Tag size={18} />
          Per Categoria
        </button>
      </div>

      <div className="mb-4">
        <input 
          type="text" 
          className="input w-full" 
          placeholder="Cerca per nome o categoria..." 
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{ padding: '0.75rem' }}
        />
      </div>

      {viewMode === 'product' && (
        <div className="card" style={{ padding: '1rem 0' }}>
          <h3 className="mb-3 px-4" style={{ fontSize: '1.1rem', margin: '0 0 1rem 0' }}>Consumi per Prodotto</h3>
          {filteredSortedByProduct.length > 0 ? (
            <div className="flex flex-col">
              {filteredSortedByProduct.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center" style={{ padding: '0.75rem 1rem', borderBottom: idx < filteredSortedByProduct.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div>
                    <div className="font-bold">{item.name}</div>
                    <div className="text-xs text-muted flex items-center gap-2 mt-1">
                      <span style={{ background: 'var(--surface)', padding: '2px 6px', borderRadius: '4px' }}>{item.category}</span>
                      <span>Valore: € {item.value.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="font-bold text-danger text-lg">{item.amount} pz</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted text-center py-4">Nessun risultato.</p>
          )}
        </div>
      )}

      {viewMode === 'category' && (
        <div className="card" style={{ padding: '1rem 0' }}>
          <h3 className="mb-3 px-4" style={{ fontSize: '1.1rem', margin: '0 0 1rem 0' }}>Consumi per Categoria</h3>
          {filteredSortedByCategory.length > 0 ? (
            <div className="flex flex-col">
              {filteredSortedByCategory.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center" style={{ padding: '1rem', borderBottom: idx < filteredSortedByCategory.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div className="flex items-center gap-3">
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                      <Tag size={20} />
                    </div>
                    <div>
                      <div className="font-bold text-lg">{item.name}</div>
                      <div className="text-sm text-muted">Controvalore: € {item.value.toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="font-bold text-lg text-danger">{item.amount} pz</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted text-center py-4">Nessun risultato.</p>
          )}
        </div>
      )}
    </div>
  );
}
