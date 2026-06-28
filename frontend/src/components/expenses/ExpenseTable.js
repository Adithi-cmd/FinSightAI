import React from 'react';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

export default function ExpenseTable({ expenses = [], onEdit, onDelete, page, pages, onPageChange }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  if (!expenses.length) return (
    <div className="empty-state">
      <div className="icon">💸</div>
      <p>No expenses found.</p>
    </div>
  );

  return (
    <>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr><th>Title</th><th>Category</th><th>Payment</th><th>Date</th><th>Notes</th><th style={{ textAlign: 'right' }}>Amount</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {expenses.map(e => (
              <tr key={e._id}>
                <td style={{ fontWeight: 500 }}>{e.title}</td>
                <td><span className="badge badge-purple">{e.category}</span></td>
                <td><span className="badge badge-blue">{e.paymentMode}</span></td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{formatDate(e.date)}</td>
                <td style={{ color: 'var(--text-muted)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.8rem' }}>{e.notes || '—'}</td>
                <td style={{ textAlign: 'right', color: 'var(--red)', fontWeight: 600 }}>-{formatCurrency(e.amount, currency)}</td>
                <td>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => onEdit(e)} className="btn btn-icon btn-secondary" title="Edit"><FiEdit2 size={13} /></button>
                    <button onClick={() => onDelete(e._id)} style={{ background: 'var(--red-light)', color: 'var(--red)', border: 'none', cursor: 'pointer', padding: 7, borderRadius: 6 }} title="Delete"><FiTrash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          <button disabled={page === 1} onClick={() => onPageChange(page - 1)} className="btn btn-secondary btn-sm">Previous</button>
          <span style={{ padding: '6px 12px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Page {page} of {pages}</span>
          <button disabled={page === pages} onClick={() => onPageChange(page + 1)} className="btn btn-secondary btn-sm">Next</button>
        </div>
      )}
    </>
  );
}