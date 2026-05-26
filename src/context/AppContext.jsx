import { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, writeBatch } from 'firebase/firestore';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

// Categorie di default richieste
const DEFAULT_CATEGORIES = [
  'Birre', 'Liquoristica', 'Alcolici', 'Soft Drink', 'Acqua', 
  'Sciroppi', 'Bolle & Champagne', 'Vini Bianchi', 'Vini Rosati', 
  'Vini Rossi', 'Prodotti per la pulizia', 'Carta, Posate, Bicchieri', 'Caffetteria'
];

const DEFAULT_SUPPLIERS = [
  { id: 's1', name: 'Napoletano', contact: '', email: '' },
  { id: 's2', name: 'Nonisistema', contact: '', email: '' }
];

const DEFAULT_PRODUCTS = [
  { id: 'p1', name: 'Braulio cl. 100', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 16.33 },
  { id: 'p2', name: 'Aperitivo Casoni cl. 100 L\'Orange Tradizioni.', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 7.71 },
  { id: 'p3', name: 'Bitter Campari L. 1', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 14.48 },
  { id: 'p4', name: 'Vermouth Rosso Gancia L. 1', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 7.04 },
  { id: 'p5', name: 'Triple Sec Bonal L. 1', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 10.64 },
  { id: 'p6', name: 'Vodka Belvedere cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 29.9 },
  { id: 'p7', name: 'Amaro Montenegro cl. 70', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 15.31 },
  { id: 'p8', name: 'Vecchio Amaro Del Capo cl. 70', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 15.87 },
  { id: 'p9', name: 'Fernet Branca cl. 70', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 16 },
  { id: 'p10', name: 'Fernet Brancamenta cl. 70', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 16.04 },
  { id: 'p11', name: 'Sambuca Ramazzotti cl. 70', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 10.49 },
  { id: 'p12', name: 'Limoncello Di Capri cl. 70', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 11.36 },
  { id: 'p13', name: 'Baileys Original cl. 70', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 14.11 },
  { id: 'p14', name: 'Jagermeister cl. 70', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 14.11 },
  { id: 'p15', name: 'Laphroaig 10y 70 cl', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 33.48 },
  { id: 'p16', name: 'Whisky Caol Ila 12y cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 48.31 },
  { id: 'p17', name: 'Amaretto Disaronno cl. 70', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 12.3 },
  { id: 'p18', name: 'Whisky Johnnie Walker Black cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 20.94 },
  { id: 'p19', name: 'Gin Malfy Rosa cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 26.11 },
  { id: 'p20', name: 'Amaro Lucano cl. 70', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 11.4 },
  { id: 'p21', name: 'Havana Club 3y cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 15.07 },
  { id: 'p22', name: 'Havana 7y cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 19.4 },
  { id: 'p23', name: 'Gin Monkey 47 cl. 50', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 39.11 },
  { id: 'p24', name: 'Gin Hendrck Original cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 44.15 },
  { id: 'p25', name: 'Campari Soda cl. 10', category: 'Soft Drink', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Cartone', conversionFactor: 100, stock: 10, minStock: 1, price: 40.05 },
  { id: 'p26', name: 'Angostura', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 0 },
  { id: 'p27', name: 'Orange Bitter', category: 'Liquoristica', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 0 },
  { id: 'p28', name: 'Ginger Ale Thomas Henry ml. 200', category: 'Soft Drink', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Cartone', conversionFactor: 24, stock: 10, minStock: 1, price: 26.36 },
  { id: 'p29', name: 'Gin Mare cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 28.7 },
  { id: 'p30', name: 'Tequila Herradura Reposado cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 38.36 },
  { id: 'p31', name: 'Tequila Herradura Silver cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 26.7 },
  { id: 'p32', name: 'Rum Diplomatico Reserva Exclusiva cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 35.46 },
  { id: 'p33', name: 'Gin Tanqueray cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 15.55 },
  { id: 'p34', name: 'Rum Zacapa 23 cl. 70', category: 'Alcolici', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 48.9 },
  { id: 'p35', name: 'Bicchieri plastica 200cc', category: 'Carta, Posate, Bicchieri', supplierId: 's2', unit: 'Pacco', purchaseUnit: 'Pacco', conversionFactor: 1, stock: 10, minStock: 1, price: 0 },
  { id: 'p36', name: 'Caffè Borbone', category: 'Caffetteria', supplierId: 's2', unit: 'Pacco', purchaseUnit: 'Pacco', conversionFactor: 1, stock: 10, minStock: 1, price: 0 },
  { id: 'p37', name: 'Zucchero bustine', category: 'Caffetteria', supplierId: 's2', unit: 'Pacco', purchaseUnit: 'Pacco', conversionFactor: 1, stock: 10, minStock: 1, price: 0 },
  { id: 'p38', name: 'Detersivo Pavimenti', category: 'Prodotti per la pulizia', supplierId: 's2', unit: 'Pacco', purchaseUnit: 'Pacco', conversionFactor: 1, stock: 10, minStock: 1, price: 0 },
  { id: 'p39', name: 'Tovaglioli carta', category: 'Carta, Posate, Bicchieri', supplierId: 's2', unit: 'Pacco', purchaseUnit: 'Pacco', conversionFactor: 1, stock: 10, minStock: 1, price: 0 },
  { id: 'p40', name: 'Sciroppo Zucchero cl. 70', category: 'Sciroppi', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 5.4 },
  { id: 'p41', name: 'Prosecco Valdo cl. 75', category: 'Bolle & Champagne', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 6.5 },
  { id: 'p42', name: 'Champagne Moet Chandon cl. 75', category: 'Bolle & Champagne', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Bottiglia', conversionFactor: 1, stock: 10, minStock: 1, price: 38.5 },
  { id: 'p43', name: 'Birra Peroni cl. 33', category: 'Birre', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Cartone', conversionFactor: 24, stock: 10, minStock: 1, price: 15.6 },
  { id: 'p44', name: 'Coca Cola VAP cl. 33', category: 'Soft Drink', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Cartone', conversionFactor: 24, stock: 10, minStock: 1, price: 16.6 },
  { id: 'p45', name: 'Acqua Panna Nat. cl. 50', category: 'Acqua', supplierId: 's1', unit: 'Bottiglia', purchaseUnit: 'Cartone', conversionFactor: 24, stock: 10, minStock: 1, price: 8.92 }
];

export const getCategoryColor = (categoryName) => {
  if (!categoryName) return { bg: 'var(--bg-color)', text: 'var(--text-muted)', border: 'var(--border)' };
  
  const normCat = categoryName.toLowerCase().trim();
  
  if (normCat.includes('vini rosati')) return { bg: '#FCE7F3', text: '#9D174D', border: '#FBCFE8' }; // rosa
  if (normCat.includes('vini bianchi')) return { bg: '#FEF9C3', text: '#854D0E', border: '#FEF08A' }; // giallino chiaro
  if (normCat.includes('acqua')) return { bg: '#DBEAFE', text: '#1E40AF', border: '#BFDBFE' }; // azzurro
  if (normCat.includes('alcolici')) return { bg: '#FFEDD5', text: '#9A3412', border: '#FED7AA' }; // arancione
  if (normCat.includes('birre')) return { bg: '#FEF08A', text: '#854D0E', border: '#FDE047' }; // giallo
  if (normCat.includes('caffetteria')) return { bg: '#E7D5C7', text: '#78350F', border: '#D6B49A' }; // marrone
  if (normCat.includes('carta') || normCat.includes('bicchieri') || normCat.includes('posate')) return { bg: '#F9FAFB', text: '#374151', border: '#D1D5DB' }; // bianco
  if (normCat.includes('liquoristica')) return { bg: '#F3E8FF', text: '#6B21A8', border: '#E9D5FF' }; // viola chiaro
  if (normCat.includes('pulizia')) return { bg: '#ECFCCB', text: '#3F6212', border: '#D9F99D' }; // giallo lime
  if (normCat.includes('vini rossi')) return { bg: '#FEE2E2', text: '#991B1B', border: '#FECACA' }; // bordeaux
  
  // Per 'Bolle e champagne' o altre categorie non specificate, usiamo l'hash originale
  const CATEGORY_COLORS = [
    { bg: '#DBEAFE', text: '#1E40AF', border: '#BFDBFE' }, // Blue
    { bg: '#D1FAE5', text: '#065F46', border: '#A7F3D0' }, // Green
    { bg: '#FEF3C7', text: '#92400E', border: '#FDE68A' }, // Yellow
    { bg: '#FEE2E2', text: '#991B1B', border: '#FECACA' }, // Red
    { bg: '#E0E7FF', text: '#3730A3', border: '#C7D2FE' }, // Indigo
    { bg: '#FAE8FF', text: '#86198F', border: '#F5D0FE' }, // Fuchsia
    { bg: '#FFEDD5', text: '#9A3412', border: '#FED7AA' }, // Orange
    { bg: '#F3E8FF', text: '#6B21A8', border: '#E9D5FF' }, // Purple
    { bg: '#CCFBF1', text: '#115E59', border: '#99F6E4' }, // Teal
    { bg: '#FCE7F3', text: '#9D174D', border: '#FBCFE8' }, // Pink
  ];
  let hash = 0;
  for (let i = 0; i < categoryName.length; i++) {
    hash = categoryName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % CATEGORY_COLORS.length;
  return CATEGORY_COLORS[index];
};

export const AppProvider = ({ children }) => {
  // Stato
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [activities, setActivities] = useState([]);
  const [ordersHistory, setOrdersHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Inizializzazione Firebase e Migrazione Dati Locali
  useEffect(() => {
    let migrated = localStorage.getItem('mag_migrated') === 'true';

    const unsubProducts = onSnapshot(collection(db, 'products'), async (snapshot) => {
      const pList = snapshot.docs.map(d => d.data());
      setProducts(pList);
      
      // MIGRATION LOGIC (Run once if Firestore is empty)
      if (pList.length === 0 && !migrated) {
        migrated = true; // prevent double run
        const localProducts = JSON.parse(localStorage.getItem('mag_products')) || [];
        const batch = writeBatch(db);
        
        if (localProducts.length > 0) {
           localProducts.forEach(prod => {
             batch.set(doc(db, 'products', prod.id), prod);
           });
           const localActivities = JSON.parse(localStorage.getItem('mag_activities')) || [];
           localActivities.forEach(act => {
             batch.set(doc(db, 'activities', act.id), act);
           });
           const localSuppliers = JSON.parse(localStorage.getItem('mag_suppliers')) || [];
           localSuppliers.forEach(sup => {
             batch.set(doc(db, 'suppliers', sup.id), sup);
           });
           const localOrders = JSON.parse(localStorage.getItem('mag_orders')) || [];
           localOrders.forEach(ord => {
             batch.set(doc(db, 'orders', ord.id), ord);
           });
           const localCategories = JSON.parse(localStorage.getItem('mag_categories')) || DEFAULT_CATEGORIES;
           batch.set(doc(db, 'settings', 'categories'), { list: localCategories });
        } else {
           // Fresh install migration
           DEFAULT_PRODUCTS.forEach(prod => {
             batch.set(doc(db, 'products', prod.id), prod);
           });
           DEFAULT_SUPPLIERS.forEach(sup => {
             batch.set(doc(db, 'suppliers', sup.id), sup);
           });
           batch.set(doc(db, 'settings', 'categories'), { list: DEFAULT_CATEGORIES });
        }
        
        await batch.commit();
        localStorage.setItem('mag_migrated', 'true');
      }
    });

    const unsubSuppliers = onSnapshot(collection(db, 'suppliers'), (snapshot) => {
      setSuppliers(snapshot.docs.map(d => d.data()));
    });
    
    const unsubActivities = onSnapshot(collection(db, 'activities'), (snapshot) => {
      const acts = snapshot.docs.map(d => d.data()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setActivities(acts);
    });

    const unsubOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      const ords = snapshot.docs.map(d => d.data()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setOrdersHistory(ords);
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'categories'), (docSnap) => {
      if (docSnap.exists() && docSnap.data().list) {
        setCategories(docSnap.data().list);
      }
    });

    // Simuliamo la fine del caricamento
    setTimeout(() => setLoading(false), 800);

    return () => {
      unsubProducts();
      unsubSuppliers();
      unsubActivities();
      unsubOrders();
      unsubSettings();
    };
  }, []);

  // --- AZIONI ATTIVITA' ---
  const addActivity = async (user, action, details, metadata = null) => {
    const actId = Date.now().toString() + Math.random().toString(36).substr(2, 5);
    const actData = {
      id: actId,
      user: user.name,
      action,
      details,
      metadata,
      timestamp: new Date().toISOString()
    };
    await setDoc(doc(db, 'activities', actId), actData);
  };

  // --- AZIONI ORDINI ---
  const saveOrder = async (orderData, user) => {
    const orderId = Date.now().toString();
    const newOrder = {
      id: orderId,
      ...orderData,
      timestamp: new Date().toISOString(),
      createdBy: user.name,
      delivered: false
    };
    await setDoc(doc(db, 'orders', orderId), newOrder);
    if (user) {
      addActivity(user, 'CREATE_ORDER', `Ha generato un ordine per ${orderData.supplierName} (${orderData.items.length} prodotti)`);
    }
  };

  const deliverOrder = async (orderId, user) => {
    const order = ordersHistory.find(o => o.id === orderId);
    if (!order || order.delivered) return;

    await updateDoc(doc(db, 'orders', orderId), {
      delivered: true,
      deliveredAt: new Date().toISOString()
    });

    const batch = writeBatch(db);
    
    order.items.forEach(item => {
      const product = products.find(p => p.id === item.id);
      if (product) {
        const factor = Number(product.conversionFactor) || 1;
        const unitsToAdd = item.quantity * factor;
        const pRef = doc(db, 'products', product.id);
        batch.update(pRef, { stock: product.stock + unitsToAdd });
      }
    });
    
    await batch.commit();

    if (user) {
      addActivity(user, 'DELIVER_ORDER', `Ha segnato come consegnato l'ordine da ${order.supplierName} caricando in automatico lo stock.`);
    }
  };

  // --- AZIONI CATEGORIE ---
  const addCategory = async (name, user) => {
    if (!categories.includes(name)) {
      const newCat = [...categories, name];
      await setDoc(doc(db, 'settings', 'categories'), { list: newCat });
      if (user) addActivity(user, 'CREATE_CATEGORY', `Ha aggiunto la categoria: ${name}`);
    }
  };
  const removeCategory = async (name, user) => {
    const newCat = categories.filter(c => c !== name);
    await setDoc(doc(db, 'settings', 'categories'), { list: newCat });
    if (user) addActivity(user, 'DELETE_CATEGORY', `Ha rimosso la categoria: ${name}`);
  };

  // --- AZIONI FORNITORI ---
  const addSupplier = async (supplier, user) => {
    const supId = Date.now().toString();
    const newSup = { ...supplier, id: supId };
    await setDoc(doc(db, 'suppliers', supId), newSup);
    if (user) addActivity(user, 'CREATE_SUPPLIER', `Ha aggiunto il fornitore: ${supplier.name}`);
  };
  const updateSupplier = async (id, data, user) => {
    await updateDoc(doc(db, 'suppliers', id), data);
    if (user) addActivity(user, 'UPDATE_SUPPLIER', `Ha aggiornato il fornitore: ${data.name}`);
  };
  const removeSupplier = async (id, user) => {
    const s = suppliers.find(sup => sup.id === id);
    await deleteDoc(doc(db, 'suppliers', id));
    if (user && s) addActivity(user, 'DELETE_SUPPLIER', `Ha rimosso il fornitore: ${s.name}`);
  };

  // --- AZIONI PRODOTTI ---
  const addProduct = async (product, user) => {
    const prodId = Date.now().toString();
    const newProd = {
      ...product, 
      id: prodId,
      stock: Number(product.stock) || 0,
      minStock: Number(product.minStock) || 0,
      conversionFactor: Number(product.conversionFactor) || 1,
      purchaseUnit: product.purchaseUnit || product.unit
    };
    await setDoc(doc(db, 'products', prodId), newProd);
    if (user) addActivity(user, 'CREATE_PRODUCT', `Ha aggiunto il prodotto: ${product.name}`);
  };
  const updateProduct = async (id, data, user) => {
    const updateData = {
      ...data,
      conversionFactor: Number(data.conversionFactor) || 1,
      purchaseUnit: data.purchaseUnit || data.unit
    };
    await updateDoc(doc(db, 'products', id), updateData);
    if (user) addActivity(user, 'UPDATE_PRODUCT', `Ha aggiornato il prodotto: ${data.name}`);
  };
  const removeProduct = async (id, user) => {
    const p = products.find(prod => prod.id === id);
    await deleteDoc(doc(db, 'products', id));
    if (user && p) addActivity(user, 'DELETE_PRODUCT', `Ha rimosso il prodotto: ${p.name}`);
  };
  
  // Aggiornamento rapido stock
  const updateStock = async (id, amount, user) => {
    const p = products.find(prod => prod.id === id);
    if (p) {
      const newStock = Math.max(0, p.stock + amount);
      await updateDoc(doc(db, 'products', id), { stock: newStock });
      
      if (user) {
        const actionText = amount > 0 ? 'aggiunto' : 'rimosso';
        const factor = Number(p.conversionFactor) || 1;
        const pricePerUnit = (Number(p.price) || 0) / factor;
        const value = Math.abs(amount) * pricePerUnit;
        
        addActivity(user, 'UPDATE_STOCK', `Ha ${actionText} ${Math.abs(amount)} ${p.unit} di ${p.name} (Nuovo stock: ${newStock})`, {
          productId: p.id,
          productName: p.name,
          amount: amount,
          value: value
        });
      }
    }
  };

  return (
    <AppContext.Provider value={{
      categories, addCategory, removeCategory,
      suppliers, addSupplier, updateSupplier, removeSupplier,
      products, addProduct, updateProduct, removeProduct, updateStock,
      activities, addActivity,
      ordersHistory, saveOrder, deliverOrder,
      loading
    }}>
      {children}
    </AppContext.Provider>
  );
};
