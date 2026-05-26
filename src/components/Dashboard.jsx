import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { AlertTriangle, TrendingDown, TrendingUp, DollarSign, Calendar, Flame } from 'lucide-react';

export default function Dashboard({ setActiveTab }) {
  const { products, activities, ordersHistory } = useAppContext();
  const [timeframe, setTimeframe] = useState('30d');
  const [specificDate, setSpecificDate] = useState(new Date().toISOString().split('T')[0]);

  const lowStockProducts = products.filter(p => p.stock <= p.minStock);

  // 1. Costo del Magazzino (Sempre attuale)
  const inventoryValue = products.reduce((acc, p) => {
    const factor = Number(p.conversionFactor) || 1;
    const pricePerUnit = (Number(p.price) || 0) / factor;
    return acc + (p.stock * pricePerUnit);
  }, 0);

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

  const filteredOrders = ordersHistory.filter(o => filterByTimeframe(o.timestamp));
  const filteredActivities = activities.filter(a => filterByTimeframe(a.timestamp));

  // 2. Analisi degli ordini
  const totalOrdersValue = filteredOrders.reduce((acc, order) => {
    const orderCost = order.items.reduce((sum, item) => {
      const prod = products.find(p => p.id === item.id);
      const price = prod ? (Number(prod.price) || 0) : 0;
      return sum + (item.quantity * price);
    }, 0);
    return acc + orderCost;
  }, 0);
  
  const pendingOrdersCount = ordersHistory.filter(o => !o.delivered).length;

  // 3. Analisi dei consumi
  const consumptions = filteredActivities.filter(a => a.action === 'UPDATE_STOCK' && a.details.includes('rimosso'));
  
  const consumedValue = consumptions.reduce((acc, c) => {
    if (c.metadata && c.metadata.value) {
      return acc + c.metadata.value;
    }
    return acc;
  }, 0);

  const consumedUnits = consumptions.reduce((acc, c) => {
    if (c.metadata && c.metadata.amount) {
      return acc + Math.abs(c.metadata.amount);
    }
    return acc;
  }, 0);

  // Top Consumi
  const productConsumption = {};
  consumptions.forEach(c => {
    if (c.metadata && c.metadata.productId) {
      const pid = c.metadata.productId;
      if (!productConsumption[pid]) {
        productConsumption[pid] = { name: c.metadata.productName, amount: 0, value: 0 };
      }
      productConsumption[pid].amount += Math.abs(c.metadata.amount);
      productConsumption[pid].value += c.metadata.value;
    }
  });

  // Sort by amount first instead of value
  const topConsumed = Object.values(productConsumption)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  return (
    <div className="animate-slide-in">
      <div className="flex justify-between items-center mb-4">
        <h2 style={{ margin: 0 }}>Analisi</h2>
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
        <div className="flex justify-end mb-4 animate-slide-in">
          <input 
            type="date" 
            className="input text-sm" 
            value={specificDate} 
            onChange={(e) => setSpecificDate(e.target.value)} 
            style={{ padding: '0.5rem 1rem', flex: 1, maxWidth: '200px' }}
          />
        </div>
      )}
      
      <div className="grid-2 mb-4">
        <div className="card text-center" style={{ borderTop: '4px solid var(--warning)', padding: '1.25rem 1rem', marginBottom: 0 }}>
          <TrendingDown className="text-warning mx-auto mb-2" size={28} />
          <h3 style={{ fontSize: '1.5rem', margin: '0.25rem 0' }}>{consumedUnits} pz</h3>
          <p className="text-muted text-sm font-bold">Consumi Totali</p>
          <p className="text-muted text-xs mt-1">Valore: € {consumedValue.toFixed(2)}</p>
        </div>
        
        <div className="card text-center" style={{ borderTop: '4px solid var(--success)', padding: '1.25rem 1rem', marginBottom: 0 }}>
          <TrendingUp className="text-success mx-auto mb-2" size={28} />
          <h3 style={{ fontSize: '1.5rem', margin: '0.25rem 0' }}>€ {totalOrdersValue.toFixed(2)}</h3>
          <p className="text-muted text-sm font-bold">Spesa Ordini</p>
        </div>
      </div>

      <div className="grid-2 mb-4">
        <div className="card text-center" style={{ borderTop: '4px solid var(--primary)', padding: '1.25rem 1rem', marginBottom: 0 }}>
          <DollarSign className="text-primary mx-auto mb-2" size={28} />
          <h3 style={{ fontSize: '1.5rem', margin: '0.5rem 0' }}>€ {inventoryValue.toFixed(2)}</h3>
          <p className="text-muted text-sm font-bold">Giacenza Attuale</p>
        </div>
        <div className="card text-center" style={{ borderTop: '4px solid var(--text-muted)', padding: '1.25rem 1rem', marginBottom: 0 }}>
          <AlertTriangle className="text-muted mx-auto mb-2" size={28} />
          <h3 style={{ fontSize: '1.5rem', margin: '0.5rem 0' }}>{pendingOrdersCount}</h3>
          <p className="text-muted text-sm font-bold">Ordini in Attesa</p>
        </div>
      </div>

      <div className="card mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Flame className="text-danger" size={20} />
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Top Consumi</h3>
        </div>
        
        {topConsumed.length > 0 ? (
          <div className="flex flex-col gap-2">
            {topConsumed.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center" style={{ padding: '0.75rem', background: 'rgba(0,0,0,0.03)', borderRadius: 'var(--radius-sm)' }}>
                <div>
                  <div className="font-bold">{item.name}</div>
                  <div className="text-xs text-muted">Valore: € {item.value.toFixed(2)}</div>
                </div>
                <div className="font-bold text-danger" style={{ fontSize: '1.1rem' }}>{item.amount} pz</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted text-sm text-center py-4">Nessun dato di consumo nel periodo.</p>
        )}
        
        <button 
          className="btn btn-outline w-full mt-3" 
          onClick={() => setActiveTab('analytics')}
        >
          Vedi Analisi Dettagliata
        </button>
      </div>

      <div className="card" style={{ borderColor: lowStockProducts.length > 0 ? 'var(--warning)' : 'var(--border)' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className={lowStockProducts.length > 0 ? "text-warning" : "text-success"} size={20} />
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Allarmi Scorte</h3>
          </div>
          <span className="font-bold">{lowStockProducts.length}</span>
        </div>
        
        {lowStockProducts.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {lowStockProducts.slice(0, 5).map(p => (
              <div key={p.id} className="flex items-center justify-between" style={{ padding: '0.5rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius-sm)' }}>
                <span className="font-bold">{p.name}</span>
                <span className="text-warning text-sm">Rimasti: {p.stock} (Min: {p.minStock})</span>
              </div>
            ))}
            {lowStockProducts.length > 5 && (
              <p className="text-center text-muted text-sm mt-2">...e altri {lowStockProducts.length - 5}</p>
            )}
          </div>
        ) : (
          <p className="text-muted">Tutti i prodotti sono sopra la scorta minima.</p>
        )}
      </div>
    </div>
  );
}
