import React, { useState, useEffect } from 'react';
import { EXPENSE_CATEGORIES, PAYMENT_MODES } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

const defaultForm = {
  title: '', amount: '', category: 'Food', paymentMode: 'UPI',
  date: new Date().toISOString().split('T')[0], notes: ''
};

export default function ExpenseForm({ editItem, onSubmit, onClose }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';
  const [form, setForm] = useState(defaultForm);

  useEffect(() => {
    if (editItem) setForm({ ...editItem, date: new Date(editItem.date).toISOString().split('T')[0] });
    else setForm(defaultForm);
  }, [editItem]);

  const handleSubmit = (e) => { e.preventDefault(); onSubmit(form, editItem?._id); };
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Title</label>
        <input className="form-control" placeholder="e.g. Lunch at restaurant" value={form.title} onChange={e => set('title', e.target.value)} required />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="form-group">
          <label className="form-label">Amount ({currency})</label>
          <input className="form-control" type="number" min="0" step="0.01" placeholder="0.00" value={form.amount} onChange={e => set('amount', e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="form-label">Date</label>
          <input className="form-control" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-control" value={form.category} onChange={e => set('category', e.target.value)}>
            {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Payment Mode</label>
          <select className="form-control" value={form.paymentMode} onChange={e => set('paymentMode', e.target.value)}>
            {PAYMENT_MODES.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Notes (optional)</label>
        <input className="form-control" placeholder="Any notes..." value={form.notes} onChange={e => set('notes', e.target.value)} />
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary">{editItem ? 'Update Expense' : 'Add Expense'}</button>
      </div>
    </form>
  );
}