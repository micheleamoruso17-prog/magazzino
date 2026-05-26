import { useState } from 'react';
import { Package, ShoppingCart, Users, ClipboardList, LayoutDashboard, LogOut, History, BarChart2 } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import StockManager from './components/StockManager';
import Orders from './components/Orders';
import Suppliers from './components/Suppliers';
import ActivityLog from './components/ActivityLog';
import Analytics from './components/Analytics';
import Login from './components/Login';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuthContext } from './context/AuthContext';

function AppContent() {
  const { currentUser, logout } = useAuthContext();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!currentUser) {
    return <Login />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard setActiveTab={setActiveTab} />;
      case 'products': return <Products />;
      case 'stock': return <StockManager />;
      case 'suppliers': return <Suppliers />;
      case 'orders': return <Orders />;
      case 'activity': return <ActivityLog />;
      case 'analytics': return <Analytics setActiveTab={setActiveTab} />;
      default: return <Dashboard />;
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="flex items-center gap-2">
          <Package className="text-primary" size={24} />
          <h1 style={{ margin: 0, fontSize: '1.25rem' }}>Magazzino</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold">{currentUser.name}</span>
          <button className="btn btn-icon btn-ghost" onClick={() => setActiveTab('analytics')} title="Analisi Dettagliata">
            <BarChart2 size={18} />
          </button>
          <button className="btn btn-icon btn-ghost" onClick={() => setActiveTab('activity')} title="Registro Attività">
            <History size={18} />
          </button>
          <button className="btn btn-icon btn-ghost text-danger" onClick={logout} title="Esci">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="app-content animate-slide-in">
        {renderContent()}
      </main>

      <nav className="bottom-nav">
        <button className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
          <LayoutDashboard size={20} />
          <span>Home</span>
        </button>
        <button className={`nav-item ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>
          <Package size={20} />
          <span>Prodotti</span>
        </button>
        <button className={`nav-item ${activeTab === 'stock' ? 'active' : ''}`} onClick={() => setActiveTab('stock')}>
          <ClipboardList size={20} />
          <span>Stock</span>
        </button>
        <button className={`nav-item ${activeTab === 'suppliers' ? 'active' : ''}`} onClick={() => setActiveTab('suppliers')}>
          <Users size={20} />
          <span>Fornitori</span>
        </button>
        <button className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
          <ShoppingCart size={20} />
          <span>Ordini</span>
        </button>
      </nav>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
