import React from 'react';
import { PieChart as RePieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency, CATEGORY_COLORS } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

export default function PieChart({ data = [], height = 260, title }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  if (!data.length) return (
    <div className="card">
      {title && <div className="card-header"><h3 className="card-title">{title}</h3></div>}
      <div className="empty-state"><div className="icon">📊</div><p>No data available</p></div>
    </div>
  );

  return (
    <div className="card">
      {title && <div className="card-header"><h3 className="card-title">{title}</h3></div>}
      <ResponsiveContainer width="100%" height={height}>
        <RePieChart>
          <Pie data={data} cx="50%" cy="50%" outerRadius={90} dataKey="value"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            labelLine={false} fontSize={11}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#64748b'} />
            ))}
          </Pie>
          <Tooltip formatter={v => formatCurrency(v, currency)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: '0.8rem' }} />
          <Legend />
        </RePieChart>
      </ResponsiveContainer>
    </div>
  );
}