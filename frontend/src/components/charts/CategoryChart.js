import React from 'react';
import { formatCurrency, CATEGORY_COLORS } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

export default function CategoryChart({ data = [], title }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';
  const max = data.length ? Math.max(...data.map(d => d.total || d.value || 0)) : 1;

  return (
    <div className="card">
      {title && <div className="card-header"><h3 className="card-title">{title}</h3></div>}
      {data.length ? data.map(item => {
        const val = item.total || item.value || 0;
        const cat = item._id || item.name;
        const pct = (val / max) * 100;
        return (
          <div key={cat} style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: CATEGORY_COLORS[cat] || '#64748b', flexShrink: 0 }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{cat}</span>
              </div>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: CATEGORY_COLORS[cat] || 'var(--text-primary)' }}>{formatCurrency(val, currency)}</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${pct}%`, background: CATEGORY_COLORS[cat] || 'var(--accent)' }} />
            </div>
          </div>
        );
      }) : <div className="empty-state"><div className="icon">📊</div><p>No data</p></div>}
    </div>
  );
}