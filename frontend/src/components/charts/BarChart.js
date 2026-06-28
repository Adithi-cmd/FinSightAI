import React from 'react';
import { BarChart as ReBarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { formatCurrency } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

export default function BarChart({ data = [], bars = [], height = 260, title }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  return (
    <div className="card">
      {title && <div className="card-header"><h3 className="card-title">{title}</h3></div>}
      <ResponsiveContainer width="100%" height={height}>
        <ReBarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
          <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} tickFormatter={v => `${currency}${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            formatter={v => formatCurrency(v, currency)}
            contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: '0.8rem' }}
          />
          <Legend />
          {bars.map(b => (
            <Bar key={b.key} dataKey={b.key} fill={b.color} radius={[4, 4, 0, 0]} name={b.label || b.key} />
          ))}
        </ReBarChart>
      </ResponsiveContainer>
    </div>
  );
}