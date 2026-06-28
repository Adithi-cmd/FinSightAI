import React from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

export default function RecentTransactions({ transactions = [] }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Recent Transactions</h3>
        <Link to="/expenses" style={{ color: 'var(--accent)', fontSize: '0.8rem', textDecoration: 'none', fontWeight: 500 }}>View all →</Link>
      </div>
      {transactions.length ? (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Title</th><th>Category</th><th>Date</th><th style={{ textAlign: 'right' }}>Amount</th></tr>
            </thead>
            <tbody>
              {transactions.map(t => (
                <tr key={t._id}>
                  <td style={{ fontWeight: 500 }}>{t.title}</td>
                  <td><span className="badge badge-purple">{t.category}</span></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{formatDate(t.date)}</td>
                  <td style={{ textAlign: 'right', color: 'var(--red)', fontWeight: 600 }}>-{formatCurrency(t.amount, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <div className="icon">💸</div>
          <p>No transactions yet. <Link to="/expenses" style={{ color: 'var(--accent)' }}>Add your first expense</Link></p>
        </div>
      )}
    </div>
  );
}