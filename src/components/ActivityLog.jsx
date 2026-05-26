import { useAppContext } from '../context/AppContext';
import { History, Clock } from 'lucide-react';

export default function ActivityLog() {
  const { activities } = useAppContext();

  const formatDate = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString('it-IT') + ' ' + d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="animate-slide-in">
      <div className="flex items-center gap-2 mb-4">
        <History size={24} className="text-primary" />
        <h2>Registro Attività</h2>
      </div>

      <div className="card glass">
        {activities.length === 0 ? (
          <p className="text-center text-muted py-4">Nessuna attività registrata finora.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {activities.map(act => (
              <div key={act.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '0.25rem' }}>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-sm">{act.user}</span>
                  <div className="flex items-center gap-1 text-xs text-muted">
                    <Clock size={12} /> {formatDate(act.timestamp)}
                  </div>
                </div>
                <div className="text-sm">{act.details}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
