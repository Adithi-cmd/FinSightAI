import React from 'react';
import { formatCurrency } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

export default function BudgetCard({ category, limit, spent, onChange }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';
  const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
  const over = limit > 0 && spent > limit;
  const warn = !over && limit > 0 && pct > 80;
  const color = over ? 'var(--red)' : warn ? 'var(--yellow)' : 'var(--green)';

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{category}</span>
        {over && <span className="badge badge-red">Over budget!</span>}
        {warn && <span className="badge badge-yellow">Almost full</span>}
      </div>
      <div className="form-group" style={{ marginBottom: 12 }}>
        <label className="form-label">Budget Limit ({currency})</label>
        <input className="form-control" type="number" min="0" placeholder="0"
          value={limit || ''} onChange={e => onChange(category, e.target.value)} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6 }}>
        <span style={{ color: 'var(--text-secondary)' }}>Spent: <strong style={{ color }}>{formatCurrency(spent, currency)}</strong></span>
        <span style={{ color: 'var(--text-muted)' }}>of {formatCurrency(limit || 0, currency)}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      {limit > 0 && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>{pct.toFixed(0)}% used · {formatCurrency(Math.max(0, limit - spent), currency)} remaining</div>}
    </div>
  );
}