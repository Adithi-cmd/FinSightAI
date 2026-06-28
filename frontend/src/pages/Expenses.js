import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { formatCurrency, formatDate, EXPENSE_CATEGORIES, PAYMENT_MODES, exportToCSV } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiEdit2, FiTrash2, FiDownload, FiSearch } from 'react-icons/fi';

const empty = { title:'', amount:'', category:'Food', paymentMode:'UPI', date:new Date().toISOString().split('T')[0], notes:'' };

export default function Expenses() {
  const { user } = useAuth();
  const currency = user?.currency||'₹';
  const [expenses, setExpenses] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(empty);
  const [filters, setFilters] = useState({category:'',paymentMode:'',search:'',startDate:'',endDate:''});
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = {page, limit:15, ...Object.fromEntries(Object.entries(filters).filter(([,v])=>v))};
      const {data} = await API.get('/expenses', {params});
      setExpenses(data.data); setTotal(data.total); setPages(data.pages);
    } catch { toast.error('Failed to load'); } finally { setLoading(false); }
  }, [filters, page]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) { const {data} = await API.put(`/expenses/${editItem._id}`, form); setExpenses(p=>p.map(x=>x._id===editItem._id?data.data:x)); toast.success('Updated'); }
      else { const {data} = await API.post('/expenses', form); setExpenses(p=>[data.data,...p]); toast.success('Added'); }
      setShowModal(false); setEditItem(null);
    } catch (err) { toast.error(err.response?.data?.message||'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    await API.delete(`/expenses/${id}`);
    setExpenses(p=>p.filter(x=>x._id!==id)); toast.success('Deleted');
  };

  return (
    <div className="fade-in">
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <div><h1 style={{fontSize:'1.5rem',fontWeight:700}}>Expenses</h1><p style={{color:'var(--text-secondary)',fontSize:'0.875rem'}}>{total} transactions</p></div>
        <div style={{display:'flex',gap:8}}>
          <button onClick={async()=>{const {data}=await API.get('/reports/export?type=expense');exportToCSV(data.data.expenses.map(e=>({Title:e.title,Amount:e.amount,Category:e.category,Date:formatDate(e.date)})),'expenses');toast.success('Exported!');}} className="btn btn-secondary btn-sm"><FiDownload size={14}/> Export</button>
          <button onClick={()=>{setEditItem(null);setForm(empty);setShowModal(true);}} className="btn btn-primary"><FiPlus size={16}/> Add Expense</button>
        </div>
      </div>
      <div className="card" style={{marginBottom:16}}>
        <div className="filters">
          <div style={{position:'relative',flex:1,minWidth:200}}>
            <FiSearch size={14} style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'var(--text-muted)'}}/>
            <input className="form-control" style={{paddingLeft:32}} placeholder="Search..." value={filters.search} onChange={e=>setFilters({...filters,search:e.target.value})}/>
          </div>
          <select className="form-control" value={filters.category} onChange={e=>setFilters({...filters,category:e.target.value})}><option value="">All Categories</option>{EXPENSE_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>
          <select className="form-control" value={filters.paymentMode} onChange={e=>setFilters({...filters,paymentMode:e.target.value})}><option value="">All Payments</option>{PAYMENT_MODES.map(p=><option key={p}>{p}</option>)}</select>
          <input type="date" className="form-control" value={filters.startDate} onChange={e=>setFilters({...filters,startDate:e.target.value})}/>
          <input type="date" className="form-control" value={filters.endDate} onChange={e=>setFilters({...filters,endDate:e.target.value})}/>
          <button className="btn btn-secondary btn-sm" onClick={()=>setFilters({category:'',paymentMode:'',search:'',startDate:'',endDate:''})}>Clear</button>
        </div>
      </div>
      <div className="card">
        {loading ? <p style={{padding:20,textAlign:'center',color:'var(--text-muted)'}}>Loading...</p> : expenses.length ? (
          <>
            <div className="table-wrapper"><table><thead><tr><th>Title</th><th>Category</th><th>Payment</th><th>Date</th><th style={{textAlign:'right'}}>Amount</th><th>Actions</th></tr></thead>
            <tbody>{expenses.map(e=>(
              <tr key={e._id}>
                <td style={{fontWeight:500}}>{e.title}</td>
                <td><span className="badge badge-purple">{e.category}</span></td>
                <td><span className="badge badge-blue">{e.paymentMode}</span></td>
                <td style={{color:'var(--text-muted)',fontSize:'0.8rem'}}>{formatDate(e.date)}</td>
                <td style={{textAlign:'right',color:'var(--red)',fontWeight:600}}>-{formatCurrency(e.amount,currency)}</td>
                <td><div style={{display:'flex',gap:4}}>
                  <button onClick={()=>{setEditItem(e);setForm({...e,date:new Date(e.date).toISOString().split('T')[0]});setShowModal(true);}} className="btn btn-icon btn-secondary"><FiEdit2 size={13}/></button>
                  <button onClick={()=>handleDelete(e._id)} style={{background:'var(--red-light)',color:'var(--red)',border:'none',cursor:'pointer',padding:7,borderRadius:6}}><FiTrash2 size={13}/></button>
                </div></td>
              </tr>
            ))}</tbody></table></div>
            {pages>1&&<div style={{display:'flex',justifyContent:'center',gap:8,marginTop:16}}>
              <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="btn btn-secondary btn-sm">Prev</button>
              <span style={{padding:'6px 12px',fontSize:'0.875rem',color:'var(--text-secondary)'}}>Page {page}/{pages}</span>
              <button disabled={page===pages} onClick={()=>setPage(p=>p+1)} className="btn btn-secondary btn-sm">Next</button>
            </div>}
          </>
        ) : <div className="empty-state"><div className="icon">💸</div><p>No expenses yet.</p></div>}
      </div>
      {showModal&&(
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><h3 className="modal-title">{editItem?'Edit':'Add'} Expense</h3><button className="modal-close" onClick={()=>setShowModal(false)}>✕</button></div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label className="form-label">Title</label><input className="form-control" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Amount</label><input className="form-control" type="number" min="0" step="0.01" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} required/></div>
                <div className="form-group"><label className="form-label">Date</label><input className="form-control" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required/></div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Category</label><select className="form-control" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{EXPENSE_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
                <div className="form-group"><label className="form-label">Payment Mode</label><select className="form-control" value={form.paymentMode} onChange={e=>setForm({...form,paymentMode:e.target.value})}>{PAYMENT_MODES.map(p=><option key={p}>{p}</option>)}</select></div>
              </div>
              <div className="form-group"><label className="form-label">Notes</label><input className="form-control" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={()=>setShowModal(false)}>Cancel</button><button type="submit" className="btn btn-primary">{editItem?'Update':'Add'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
