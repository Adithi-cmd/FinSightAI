import React, { useState } from 'react';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

export default function GoalCard({ goal, onEdit, onDelete, onAddSavings }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';
  const [addAmt, setAddAmt] = useState('');
  const pct = Math.min((goal.savedAmount / goal.targetAmount) * 100, 100);
  const daysLeft = Math.ceil((new Date(goal.targetDate) - new Date()) / (1000 * 60 * 60 * 24));

  return (
    <div className="card" style={{ borderTop: `4px solid ${goal.color || '#6366f1'}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <h3 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 4 }}>{goal.title}</h3>
          <span className="badge badge-purple">{goal.category}</span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={() => onEdit(goal)} className="btn btn-icon btn-secondary"><FiEdit2 size={13} /></button>
          <button onClick={() => onDelete(goal._id)} style={{ background: 'var(--red-light)', color: 'var(--red)', border: 'none', cursor: 'pointer', padding: 7, borderRadius: 6 }}><FiTrash2 size={13} /></button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
        <span style={{ fontSize: '1.4rem', fontWeight: 700, color: goal.color || 'var(--accent)' }}>{formatCurrency(goal.savedAmount, currency)}</span>
        <span style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>of {formatCurrency(goal.targetAmount, currency)}</span>
      </div>

      <div className="progress-bar" style={{ marginBottom: 6 }}>
        <div className="progress-fill" style={{ width: `${pct}%`, background: goal.isCompleted ? 'var(--green)' : goal.color || 'var(--accent)' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 14 }}>
        <span>{pct.toFixed(0)}% achieved</span>
        <span>{goal.isCompleted ? '✅ Goal Completed!' : daysLeft > 0 ? `${daysLeft} days left` : '⚠️ Overdue'}</span>
      </div>

      {!goal.isCompleted && (
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="form-control" type="number" min="1" placeholder={`Add ${currency}...`}
            value={addAmt} onChange={e => setAddAmt(e.target.value)}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary btn-sm" onClick={() => { onAddSavings(goal, Number(addAmt)); setAddAmt(''); }}>Add</button>
        </div>
      )}
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 8 }}>Target date: {formatDate(goal.targetDate)}</div>
    </div>
  );
}