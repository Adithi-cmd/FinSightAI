export const formatCurrency = (amount, currency = '₹') => {
  return `${currency}${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};
export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const EXPENSE_CATEGORIES = ['Food','Travel','Shopping','Entertainment','Bills','Education','Health','Rent','Investment','Other'];
export const INCOME_CATEGORIES = ['Salary','Freelance','Business','Investment','Gift','Rental','Other'];
export const PAYMENT_MODES = ['Cash','UPI','Credit Card','Debit Card','Net Banking','Other'];
export const CATEGORY_COLORS = {
  Food: '#f59e0b', Travel: '#3b82f6', Shopping: '#ec4899', Entertainment: '#8b5cf6',
  Bills: '#ef4444', Education: '#10b981', Health: '#06b6d4', Rent: '#f97316',
  Investment: '#6366f1', Other: '#64748b', Salary: '#10b981', Freelance: '#3b82f6',
  Business: '#8b5cf6', Gift: '#ec4899', Rental: '#f59e0b'
};
export const exportToCSV = (data, filename) => {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const csv = [headers.join(','), ...data.map(row => headers.map(h => `"${row[h] || ''}"`).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${filename}.csv`; a.click();
  URL.revokeObjectURL(url);
};
export const getCurrentMonthYear = () => {
  const now = new Date();
  return { month: now.getMonth(), year: now.getFullYear() };
};
