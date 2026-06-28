import React from 'react';
import { EXPENSE_CATEGORIES } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

export default function BudgetForm({ limits, onChange, onSave }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  return (
    <div className="card" style={{ marginBottom: 24 }}>
      <div className="card-header">
        <h3 className="card-title">Set Monthly Limits</h3>
        <button onClick={onSave} className="btn btn-primary btn-sm">Save All Limits</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
        {EXPENSE_CATEGORIES.map(cat => (
          <div key={cat} className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">{cat} ({currency})</label>
            <input className="form-control" type="number" min="0" placeholder="No limit"
              value={limits[cat] || ''} onChange={e => onChange(cat, e.target.value)} />
          </div>
        ))}
      </div>
    </div>
  );
}