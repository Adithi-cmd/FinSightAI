import React from 'react';
import { EXPENSE_CATEGORIES, PAYMENT_MODES } from '../../utils/helpers';
import { FiSearch, FiX } from 'react-icons/fi';

export default function ExpenseFilters({ filters, onChange, onClear }) {
  const set = (key, val) => onChange({ ...filters, [key]: val });

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div className="filters">
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <FiSearch size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-control" style={{ paddingLeft: 32 }} placeholder="Search expenses..."
            value={filters.search} onChange={e => set('search', e.target.value)} />
        </div>
        <select className="form-control" style={{ minWidth: 150 }} value={filters.category} onChange={e => set('category', e.target.value)}>
          <option value="">All Categories</option>
          {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select className="form-control" style={{ minWidth: 150 }} value={filters.paymentMode} onChange={e => set('paymentMode', e.target.value)}>
          <option value="">All Payment Modes</option>
          {PAYMENT_MODES.map(p => <option key={p}>{p}</option>)}
        </select>
        <input type="date" className="form-control" value={filters.startDate} onChange={e => set('startDate', e.target.value)} />
        <input type="date" className="form-control" value={filters.endDate} onChange={e => set('endDate', e.target.value)} />
        <button className="btn btn-secondary btn-sm" onClick={onClear} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <FiX size={13} /> Clear
        </button>
      </div>
    </div>
  );
}