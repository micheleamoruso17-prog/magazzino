import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAuthContext } from '../context/AuthContext';
import { Download, Plus, Minus, History, ShoppingCart, Clock, FileText, CheckCircle2, X, Truck } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Orders() {
  const { suppliers, products, saveOrder, ordersHistory, deliverOrder } = useAppContext();
  const { currentUser } = useAuthContext();
  const [activeTab, setActiveTab] = useState('new'); // 'new' | 'history'
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [orderQuantities, setOrderQuantities] = useState({});
  const [showOverview, setShowOverview] = useState(false);
  const [pendingDeliveryId, setPendingDeliveryId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const supplierProducts = products.filter(p => p.supplierId === selectedSupplierId);
  const selectedSupplier = suppliers.find(s => s.id === selectedSupplierId);
  const suggestedProducts = supplierProducts.filter(p => p.stock <= p.minStock);

  const filteredProducts = supplierProducts.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleQuantityChange = (id, delta) => {
    setOrderQuantities(prev => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [id]: next };
    });
  };

  const setSuggestedQuantities = () => {
    const newQuants = { ...orderQuantities };
    suggestedProducts.forEach(p => {
      const factor = Number(p.conversionFactor) || 1;
      const missingUnits = (p.minStock - p.stock) + 2; 
      let toOrder = Math.ceil(missingUnits / factor);
      if (toOrder <= 0) toOrder = 1;
      newQuants[p.id] = toOrder;
    });
    setOrderQuantities(newQuants);
  };

  const getItemsToOrder = () => {
    return supplierProducts
      .filter(p => orderQuantities[p.id] > 0)
      .map(p => ({
        id: p.id,
        name: p.name,
        quantity: orderQuantities[p.id],
        unit: p.purchaseUnit || p.unit
      }));
  };

  const handleReviewOrder = () => {
    const items = getItemsToOrder();
    if (items.length === 0) {
      alert("Nessun prodotto selezionato per l'ordine.");
      return;
    }
    setShowOverview(true);
  };

  const createPDFDocument = (supplierInfo, items, dateStr) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text('Ordine Fornitore', 14, 20);
    
    doc.setFontSize(12);
    doc.text(`Data: ${dateStr}`, 14, 30);
    doc.text(`Fornitore: ${supplierInfo.name}`, 14, 38);
    if (supplierInfo.email) doc.text(`Email: ${supplierInfo.email}`, 14, 46);
    if (supplierInfo.phone) doc.text(`Tel: ${supplierInfo.phone}`, 14, 54);

    const tableData = items.map(item => [item.name, `${item.quantity} ${item.unit}`]);

    autoTable(doc, {
      startY: 65,
      head: [['Prodotto', 'Quantità da Ordinare']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }
    });

    const finalY = doc.lastAutoTable.finalY || 65;
    doc.setFontSize(10);
    doc.text('Grazie,', 14, finalY + 15);
    doc.text('Lo Staff', 14, finalY + 20);

    return doc;
  };

  const handleGeneratePDF = () => {
    if (!selectedSupplier) return;

    const itemsToOrder = getItemsToOrder();

    const date = new Date().toLocaleDateString('it-IT');
    const doc = createPDFDocument(selectedSupplier, itemsToOrder, date);
    
    doc.save(`Ordine_${selectedSupplier.name.replace(/\s+/g, '_')}_${date.replace(/\//g, '-')}.pdf`);

    if (currentUser) {
      saveOrder({
        supplierId: selectedSupplier.id,
        supplierName: selectedSupplier.name,
        supplierEmail: selectedSupplier.email,
        supplierPhone: selectedSupplier.phone,
        items: itemsToOrder
      }, currentUser);
    }
    
    setOrderQuantities({});
    setShowOverview(false);
  };

  const handleDownloadHistoryPDF = (order) => {
    const d = new Date(order.timestamp).toLocaleDateString('it-IT');
    const doc = createPDFDocument({
      name: order.supplierName,
      email: order.supplierEmail,
      phone: order.supplierPhone
    }, order.items, d);
    doc.save(`Ordine_${order.supplierName.replace(/\s+/g, '_')}_${d.replace(/\//g, '-')}.pdf`);
  };

  const formatDate = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString('it-IT') + ' ' + d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="animate-slide-in">
      <div className="flex justify-between items-center mb-4">
        <h2>Ordini</h2>
        <div className="flex gap-2" style={{ background: 'rgba(0,0,0,0.05)', padding: '4px', borderRadius: 'var(--radius)' }}>
          <button 
            className={`btn btn-icon ${activeTab === 'new' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('new')}
            title="Nuovo Ordine"
          >
            <ShoppingCart size={18} />
          </button>
          <button 
            className={`btn btn-icon ${activeTab === 'history' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('history')}
            title="Storico"
          >
            <History size={18} />
          </button>
        </div>
      </div>

      {activeTab === 'new' ? (
        <div className="animate-slide-in">
          <div className="card glass">
            <div className="input-group">
              <label>Seleziona Fornitore</label>
              <select className="input" value={selectedSupplierId} onChange={e => { setSelectedSupplierId(e.target.value); setOrderQuantities({}); setSearchQuery(''); }}>
                <option value="">-- Seleziona --</option>
                {suppliers.map(sup => <option key={sup.id} value={sup.id}>{sup.name}</option>)}
              </select>
            </div>
            
            {selectedSupplierId && (
              <button className="btn btn-outline w-full" onClick={setSuggestedQuantities}>
                Pre-compila con scorte esaurite ({suggestedProducts.length})
              </button>
            )}
          </div>

          {selectedSupplierId && (
            <div className="mt-4">
              <div className="input-group mb-4">
                <input 
                  type="text" 
                  className="input" 
                  placeholder="Cerca prodotto nell'ordine..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
              <h3 className="mb-2">Prodotti ({filteredProducts.length})</h3>
              <div className="flex flex-col gap-2 mb-4">
                {filteredProducts.map(product => {
                  const pUnit = product.purchaseUnit || product.unit;
                  const factor = Number(product.conversionFactor) || 1;
                  return (
                    <div key={product.id} className="card flex justify-between items-center" style={{ padding: '0.75rem', marginBottom: 0 }}>
                      <div>
                        <div className="font-bold text-sm">{product.name}</div>
                        <div className="text-xs text-muted">In magazzino: {product.stock} {product.unit}</div>
                      </div>
                      
                      <div className="flex items-center gap-2" style={{ background: 'var(--bg-color)', borderRadius: 'var(--radius)', padding: '4px' }}>
                      <button 
                        className="btn btn-icon btn-ghost" 
                        onClick={() => handleQuantityChange(product.id, -1)}
                        style={{ width: '28px', height: '28px' }}
                      >
                        <Minus size={14} />
                      </button>
                      <div className="text-center" style={{ width: '48px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <input
                          type="number"
                          min="0"
                          className="input"
                          style={{ padding: '0.2rem', textAlign: 'center', height: '28px', fontSize: '1rem', fontWeight: 'bold', width: '100%' }}
                          value={orderQuantities[product.id] === undefined ? 0 : orderQuantities[product.id]}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            setOrderQuantities(prev => ({ ...prev, [product.id]: isNaN(val) ? 0 : Math.max(0, val) }));
                          }}
                        />
                        <div className="text-[10px] text-muted leading-tight mt-1">{pUnit}</div>
                      </div>
                      <button 
                        className="btn btn-icon btn-ghost" 
                        onClick={() => handleQuantityChange(product.id, 1)}
                        style={{ width: '28px', height: '28px' }}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    </div>
                  );
                })}
              </div>

              <button className="btn btn-primary w-full" onClick={handleReviewOrder} style={{ padding: '1rem', fontSize: '1.1rem' }}>
                <CheckCircle2 size={20} className="mr-2" style={{ display: 'inline' }} /> Rivedi Ordine
              </button>
            </div>
          )}

          {!selectedSupplierId && (
            <div className="text-center text-muted mt-8">
              <FileText size={48} className="mx-auto mb-2 opacity-50" />
              <p>Seleziona un fornitore per iniziare a compilare l'ordine.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="animate-slide-in">
          {ordersHistory.length === 0 ? (
            <div className="text-center text-muted mt-8">
              <History size={48} className="mx-auto mb-2 opacity-50" />
              <p>Nessun ordine nello storico.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {ordersHistory.map(order => (
                <div key={order.id} className="card glass" style={{ padding: '1rem', borderLeft: order.delivered ? '4px solid var(--success)' : '4px solid var(--primary)' }}>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold flex items-center gap-2">
                        {order.supplierName}
                        {order.delivered ? (
                          <span style={{ background: 'var(--success)', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '0.65rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Consegnato</span>
                        ) : (
                          <span style={{ background: 'var(--warning)', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '0.65rem', fontWeight: 'bold', textTransform: 'uppercase' }}>In Arrivo</span>
                        )}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-muted mt-1">
                        <Clock size={12} /> {formatDate(order.timestamp)} - da {order.createdBy}
                      </div>
                    </div>
                    <button className="btn btn-icon btn-outline text-primary" onClick={() => handleDownloadHistoryPDF(order)} title="Scarica PDF">
                      <Download size={16} />
                    </button>
                  </div>
                    
                    <div className="text-sm mt-3 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
                      <div className="flex justify-between items-center mb-1">
                        <strong>Articoli ({order.items.length}):</strong>
                        {order.delivered ? (
                          <span className="text-xs text-success flex items-center gap-1"><CheckCircle2 size={12}/> {formatDate(order.deliveredAt)}</span>
                        ) : (
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', height: 'auto' }} 
                            onClick={() => setPendingDeliveryId(order.id)}
                          >
                            <Truck size={14} className="mr-1" style={{display: 'inline'}} /> Conferma Entrata Merci
                          </button>
                        )}
                    </div>
                    <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                      {order.items.slice(0, 3).map((item, idx) => (
                        <li key={idx}>{item.name} ({item.quantity} {item.unit})</li>
                      ))}
                      {order.items.length > 3 && (
                        <li>...e altri {order.items.length - 3} prodotti</li>
                      )}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Delivery Confirmation Modal */}
      {pendingDeliveryId && (
        <div className="modal-backdrop animate-fade-in" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card glass animate-slide-in" style={{ width: '100%', maxWidth: '400px' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Conferma Entrata Merci</h2>
            <p className="mb-6 text-muted">
              Sei sicuro di voler segnare questo ordine come consegnato? Le quantità ordinate verranno automaticamente convertite (se necessario) e caricate nella giacenza del magazzino.
            </p>
            <div className="flex gap-2">
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setPendingDeliveryId(null)}>
                Annulla
              </button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => {
                deliverOrder(pendingDeliveryId, currentUser);
                setPendingDeliveryId(null);
              }}>
                <Truck size={18} /> Conferma Carico
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overview Modal */}
      {showOverview && (
        <div className="modal-backdrop animate-fade-in" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card glass animate-slide-in" style={{ width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="flex justify-between items-center mb-4">
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Riepilogo Ordine</h2>
              <button className="btn btn-icon btn-ghost text-muted" onClick={() => setShowOverview(false)}>
                <X size={24} />
              </button>
            </div>
            
            <div className="mb-4">
              <div className="text-sm text-muted">Fornitore</div>
              <div className="font-bold text-lg">{selectedSupplier?.name}</div>
            </div>

            <div className="mb-4">
              <div className="text-sm text-muted mb-2">Articoli da ordinare</div>
              <div style={{ background: 'var(--bg-color)', borderRadius: 'var(--radius)', padding: '0.5rem' }}>
                {getItemsToOrder().map(item => (
                  <div key={item.id} className="flex justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
                    <span className="font-bold">{item.name}</span>
                    <span>{item.quantity} {item.unit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowOverview(false)}>
                Annulla
              </button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleGeneratePDF}>
                Conferma e Genera PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
