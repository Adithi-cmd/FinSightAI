import React, { useState, useEffect } from 'react';

const GOAL_CATEGORIES = ['Electronics', 'Travel', 'Education', 'Emergency Fund', 'Vehicle', 'House', 'Other'];
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];
const defaultForm = { title: '', targetAmount: '', savedAmount: '0', targetDate: '', category: 'Other', color: '#6366f1' };

export default function GoalForm({ editItem, onSubmit, onClose }) {
  const [form, setForm] = useState(defaultForm);

  useEffect(() => {
    if (editItem) setForm({ ...editItem, targetDate: new Date(editItem.targetDate).toISOString().split('T')[0] });
    else setForm(defaultForm);
  }, [editItem]);

  const handleSubmit = (e) => { e.preventDefault(); onSubmit(form, editItem?._id); };
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Goal Title</label>
        <input className="form-control" placeholder="e.g. Buy a laptop" value={form.title} onChange={e => set('title', e.target.value)} required />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="form-group">
          <label className="form-label">Target Amount</label>
          <input className="form-control" type="number" min="1" placeholder="50000" value={form.targetAmount} onChange={e => set('targetAmount', e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="form-label">Already Saved</label>
          <input className="form-control" type="number" min="0" placeholder="0" value={form.savedAmount} onChange={e => set('savedAmount', e.target.value)} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-control" value={form.category} onChange={e => set('category', e.target.value)}>
            {GOAL_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Target Date</label>
          <input className="form-control" type="date" value={form.targetDate} onChange={e => set('targetDate', e.target.value)} required />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Color</label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {COLORS.map(c => (
            <div key={c} onClick={() => set('color', c)} style={{
              width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer',
              border: form.color === c ? '3px solid var(--text-primary)' : '3px solid transparent',
              transition: 'border 0.15s'
            }} />
          ))}
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary">{editItem ? 'Update Goal' : 'Create Goal'}</button>
      </div>
    </form>
  );
}