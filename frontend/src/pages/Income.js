import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { formatCurrency, formatDate, INCOME_CATEGORIES, exportToCSV } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiEdit2, FiTrash2, FiDownload } from 'react-icons/fi';

const PMODES = ['Cash','UPI','Bank Transfer','Cheque','Other'];
const empty = { title:'', amount:'', category:'Salary', paymentMode:'Bank Transfer', date:new Date().toISOString().split('T')[0], notes:'' };

export default function Income() {
  const { user } = useAuth();
  const currency = user?.currency||'₹';
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(empty);

  const fetch = useCallback(async () => {
    setLoading(true);
    try { const {data} = await API.get('/income'); setIncomes(data.data); }
    catch { toast.error('Failed to load'); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) { const {data} = await API.put(`/income/${editItem._id}`, form); setIncomes(p=>p.map(x=>x._id===editItem._id?data.data:x)); toast.success('Updated'); }
      else { const {data} = await API.post('/income', form); setIncomes(p=>[data.data,...p]); toast.success('Added'); }
      setShowModal(false); setEditItem(null);
    } catch (err) { toast.error(err.response?.data?.message||'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    await API.delete(`/income/${id}`);
    setIncomes(p=>p.filter(x=>x._id!==id)); toast.success('Deleted');
  };

  const total = incomes.reduce((s,i)=>s+i.amount,0);

  return (
    <div className="fade-in">
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <div><h1 style={{fontSize:'1.5rem',fontWeight:700}}>Income</h1><p style={{color:'var(--text-secondary)',fontSize:'0.875rem'}}>Total: <strong style={{color:'var(--green)'}}>{formatCurrency(total,currency)}</strong></p></div>
        <div style={{display:'flex',gap:8}}>
          <button onClick={()=>{exportToCSV(incomes.map(i=>({Title:i.title,Amount:i.amount,Category:i.category,Date:formatDate(i.date)})),'income');toast.success('Exported!');}} className="btn btn-secondary btn-sm"><FiDownload size={14}/> Export</button>
          <button onClick={()=>{setEditItem(null);setForm(empty);setShowModal(true);}} className="btn btn-primary"><FiPlus size={16}/> Add Income</button>
        </div>
      </div>
      <div className="card">
        {loading ? <p style={{padding:20,textAlign:'center',color:'var(--text-muted)'}}>Loading...</p> : incomes.length ? (
          <div className="table-wrapper"><table><thead><tr><th>Title</th><th>Category</th><th>Payment</th><th>Date</th><th style={{textAlign:'right'}}>Amount</th><th>Actions</th></tr></thead>
          <tbody>{incomes.map(i=>(
            <tr key={i._id}>
              <td style={{fontWeight:500}}>{i.title}</td>
              <td><span className="badge badge-green">{i.category}</span></td>
              <td><span className="badge badge-blue">{i.paymentMode}</span></td>
              <td style={{color:'var(--text-muted)',fontSize:'0.8rem'}}>{formatDate(i.date)}</td>
              <td style={{textAlign:'right',color:'var(--green)',fontWeight:600}}>+{formatCurrency(i.amount,currency)}</td>
              <td><div style={{display:'flex',gap:4}}>
                <button onClick={()=>{setEditItem(i);setForm({...i,date:new Date(i.date).toISOString().split('T')[0]});setShowModal(true);}} className="btn btn-icon btn-secondary"><FiEdit2 size={13}/></button>
                <button onClick={()=>handleDelete(i._id)} style={{background:'var(--red-light)',color:'var(--red)',border:'none',cursor:'pointer',padding:7,borderRadius:6}}><FiTrash2 size={13}/></button>
              </div></td>
            </tr>
          ))}</tbody></table></div>
        ) : <div className="empty-state"><div className="icon">💰</div><p>No income yet.</p></div>}
      </div>
      {showModal&&(
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><h3 className="modal-title">{editItem?'Edit':'Add'} Income</h3><button className="modal-close" onClick={()=>setShowModal(false)}>✕</button></div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label className="form-label">Title</label><input className="form-control" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Amount</label><input className="form-control" type="number" min="0" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} required/></div>
                <div className="form-group"><label className="form-label">Date</label><input className="form-control" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required/></div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Category</label><select className="form-control" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{INCOME_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
                <div className="form-group"><label className="form-label">Payment Mode</label><select className="form-control" value={form.paymentMode} onChange={e=>setForm({...form,paymentMode:e.target.value})}>{PMODES.map(p=><option key={p}>{p}</option>)}</select></div>
              </div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={()=>setShowModal(false)}>Cancel</button><button type="submit" className="btn btn-primary">{editItem?'Update':'Add'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
