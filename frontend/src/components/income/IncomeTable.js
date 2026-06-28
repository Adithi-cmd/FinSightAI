import React from 'react';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

export default function IncomeTable({ incomes = [], onEdit, onDelete }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  if (!incomes.length) return (
    <div className="empty-state"><div className="icon">💰</div><p>No income entries yet.</p></div>
  );

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr><th>Title</th><th>Category</th><th>Payment Mode</th><th>Date</th><th style={{ textAlign: 'right' }}>Amount</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {incomes.map(i => (
            <tr key={i._id}>
              <td style={{ fontWeight: 500 }}>{i.title}</td>
              <td><span className="badge badge-green">{i.category}</span></td>
              <td><span className="badge badge-blue">{i.paymentMode}</span></td>
              <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{formatDate(i.date)}</td>
              <td style={{ textAlign: 'right', color: 'var(--green)', fontWeight: 600 }}>+{formatCurrency(i.amount, currency)}</td>
              <td>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button onClick={() => onEdit(i)} className="btn btn-icon btn-secondary"><FiEdit2 size={13} /></button>
                  <button onClick={() => onDelete(i._id)} style={{ background: 'var(--red-light)', color: 'var(--red)', border: 'none', cursor: 'pointer', padding: 7, borderRadius: 6 }}><FiTrash2 size={13} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}