import React from 'react';

export default function StatCard({ label, value, color, bg, icon: Icon, change, changeLabel }) {
  return (
    <div className="stat-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span className="label">{label}</span>
        {Icon && (
          <div style={{ width: 34, height: 34, borderRadius: 8, background: bg || 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon size={16} color={color || 'var(--accent)'} />
          </div>
        )}
      </div>
      <div className="value" style={{ color: color || 'var(--text-primary)' }}>{value}</div>
      {change !== undefined && (
        <div className="change" style={{ marginTop: 4, color: change >= 0 ? 'var(--green)' : 'var(--red)', fontSize: '0.78rem', fontWeight: 500 }}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% {changeLabel || 'vs last month'}
        </div>
      )}
    </div>
  );
}