import React from 'react';
import { LineChart as ReLineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatCurrency } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

export default function LineChart({ data = [], lines = [], height = 260, title }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  return (
    <div className="card">
      {title && <div className="card-header"><h3 className="card-title">{title}</h3></div>}
      <ResponsiveContainer width="100%" height={height}>
        <ReLineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
          <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} tickFormatter={v => `${currency}${(v / 1000).toFixed(0)}k`} />
          <Tooltip formatter={v => formatCurrency(v, currency)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: '0.8rem' }} />
          {lines.map(l => (
            <Line key={l.key} type="monotone" dataKey={l.key} stroke={l.color || 'var(--accent)'}
              strokeWidth={2.5} dot={{ r: 4, fill: l.color || 'var(--accent)' }} name={l.label || l.key} />
          ))}
        </ReLineChart>
      </ResponsiveContainer>
    </div>
  );
}