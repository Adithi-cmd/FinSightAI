import React from 'react';
import StatCard from './StatCard';
import { formatCurrency } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiPieChart } from 'react-icons/fi';

export default function SummaryCards({ data }) {
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  const cards = [
    {
      label: 'Monthly Income',
      value: formatCurrency(data?.currentMonthIncome, currency),
      color: 'var(--green)', bg: 'var(--green-light)', icon: FiTrendingUp,
    },
    {
      label: 'Monthly Expenses',
      value: formatCurrency(data?.currentMonthExpense, currency),
      color: 'var(--red)', bg: 'var(--red-light)', icon: FiTrendingDown,
    },
    {
      label: 'Balance',
      value: formatCurrency(data?.balance, currency),
      color: (data?.balance || 0) >= 0 ? 'var(--green)' : 'var(--red)',
      bg: (data?.balance || 0) >= 0 ? 'var(--green-light)' : 'var(--red-light)',
      icon: FiDollarSign,
    },
    {
      label: 'Savings Rate',
      value: `${data?.savingsRate || 0}%`,
      color: 'var(--accent)', bg: 'var(--accent-light)', icon: FiPieChart,
    },
  ];

  return (
    <div className="stat-grid">
      {cards.map(c => <StatCard key={c.label} {...c} />)}
    </div>
  );
}