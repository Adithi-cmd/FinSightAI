import React, { useState, useEffect } from 'react';

const CATEGORIES = ['Streaming', 'Music', 'Fitness', 'Internet', 'Mobile', 'Software', 'Other'];
const CYCLES = ['Monthly', 'Quarterly', 'Yearly'];
const defaultForm = { name: '', amount: '', billingCycle: 'Monthly', nextBillingDate: '', category: 'Streaming', color: '#8b5cf6' };

export default function SubscriptionForm({ editItem, onSubmit, onClose }) {
  const [form, setForm] = useState(defaultForm);

  useEffect(() => {
    if (editItem) setForm({ ...editItem, nextBillingDate: new Date(editItem.nextBillingDate).toISOString().split('T')[0] });
    else setForm(defaultForm);
  }, [editItem]);

  const handleSubmit = (e) => { e.preventDefault(); onSubmit(form, editItem?._id); };
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Service Name</label>
        <input className="form-control" placeholder="e.g. Netflix, Spotify" value={form.name} onChange={e => set('name', e.target.value)} required />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="form-group">
          <label className="form-label">Amount</label>
          <input className="form-control" type="number" min="0" step="0.01" placeholder="199" value={form.amount} onChange={e => set('amount', e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="form-label">Billing Cycle</label>
          <select className="form-control" value={form.billingCycle} onChange={e => set('billingCycle', e.target.value)}>
            {CYCLES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-control" value={form.category} onChange={e => set('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Next Billing Date</label>
          <input className="form-control" type="date" value={form.nextBillingDate} onChange={e => set('nextBillingDate', e.target.value)} required />
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary">{editItem ? 'Update' : 'Add Subscription'}</button>
      </div>
    </form>
  );
}