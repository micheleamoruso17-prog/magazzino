import { useState } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { UserPlus, LogIn, Lock } from 'lucide-react';

export default function Login() {
  const { login, register } = useAuthContext();
  const [isRegistering, setIsRegistering] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Email o password errati.');
      } else {
        setError('Errore di accesso. Riprova.');
      }
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('La password deve essere di almeno 6 caratteri.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await register(name, email, password);
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('Questa email è già registrata.');
      } else {
        setError('Errore durante la registrazione. Riprova.');
      }
    }
    setLoading(false);
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100dvh', padding: '1rem' }}>
      <div className="card glass animate-slide-in" style={{ width: '100%', maxWidth: '400px' }}>
        
        {isRegistering ? (
          <form onSubmit={handleRegister}>
            <div className="text-center mb-4">
              <UserPlus className="text-primary mx-auto mb-2" size={48} />
              <h2 style={{ margin: 0 }}>Nuovo Utente</h2>
              <p className="text-muted text-sm">Crea un account per i dipendenti</p>
            </div>

            {error && <div className="text-danger text-sm mb-4 text-center">{error}</div>}

            <div className="input-group">
              <label>Nome *</label>
              <input required className="input" value={name} onChange={e => setName(e.target.value)} placeholder="Mario Rossi" />
            </div>

            <div className="input-group">
              <label>Email *</label>
              <input required type="email" className="input" value={email} onChange={e => setEmail(e.target.value)} placeholder="mario@email.it" />
            </div>

            <div className="input-group">
              <label>Password *</label>
              <input required type="password" className="input" value={password} onChange={e => setPassword(e.target.value)} placeholder="Almeno 6 caratteri" minLength={6} />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary w-full mt-4" style={{ width: '100%', padding: '1rem' }}>
              {loading ? 'Caricamento...' : 'Registra'}
            </button>

            <button type="button" className="btn btn-ghost mt-4" style={{ width: '100%' }} onClick={() => { setIsRegistering(false); setError(''); }}>
              Torna al Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin}>
            <div className="text-center mb-4">
              <Lock className="text-primary mx-auto mb-2" size={48} />
              <h2 style={{ margin: 0 }}>Accesso Staff</h2>
              <p className="text-muted text-sm">Inserisci Email e Password</p>
            </div>

            {error && <div className="text-danger text-sm mb-4 text-center">{error}</div>}

            <div className="input-group">
              <label>Email</label>
              <input required type="email" className="input" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@email.it" />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input required type="password" className="input" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary w-full mt-4" style={{ width: '100%', padding: '1rem' }}>
              <LogIn size={20} /> {loading ? 'Caricamento...' : 'Entra'}
            </button>

            <button type="button" className="btn btn-ghost mt-4" style={{ width: '100%' }} onClick={() => { setIsRegistering(true); setError(''); }}>
              Aggiungi nuovo dipendente
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
