
import React, { useState, useEffect, useMemo } from 'react';
import { Ruler, Users, Truck, FileText, Plus, Save, Trash2, Camera, ChevronDown, FileDown, ArrowRightLeft, Building2, X, CheckCircle2, Search, Filter, History, Calendar } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { MBRecord, BillAbstract } from '../types';

export const BillingModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'mb' | 'labor' | 'vendor' | 'client'>('mb');
  const { projects, selectedProjectId } = useData();
  
  const currentProjectId = selectedProjectId || (projects.length > 0 ? projects[0].id : '');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Billing & MB Engine</h2>
          <p className="text-slate-500 text-sm font-medium italic">Measurement processing & multi-stakeholder billing.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white px-4 py-2 rounded-2xl flex items-center gap-2 text-xs font-black shadow-lg shadow-indigo-100 uppercase tracking-widest">
            <Building2 size={14} />
            {projects.find(p => p.id === currentProjectId)?.name || 'Select Project'}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-1.5 flex overflow-x-auto no-scrollbar gap-1">
        <TabButton active={activeTab === 'mb'} onClick={() => setActiveTab('mb')} icon={Ruler} label="Measurement Book" />
        <TabButton active={activeTab === 'labor'} onClick={() => setActiveTab('labor')} icon={Users} label="Labour Billing" />
        <TabButton active={activeTab === 'vendor'} onClick={() => setActiveTab('vendor')} icon={Truck} label="Vendor Billing" />
        <TabButton active={activeTab === 'client'} onClick={() => setActiveTab('client')} icon={FileText} label="Client RA Bills" />
      </div>

      {!currentProjectId ? (
        <div className="bg-white p-20 text-center rounded-3xl border-2 border-dashed border-slate-200">
           <Building2 size={48} className="mx-auto text-slate-200 mb-4" />
           <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">Select project from header to continue</p>
        </div>
      ) : (
        <div className="animate-fade-in">
          {activeTab === 'mb' && <MeasurementBookView projectId={currentProjectId} />}
          {activeTab === 'labor' && <LaborBillingView projectId={currentProjectId} />}
          {activeTab === 'vendor' && <VendorBillingView projectId={currentProjectId} />}
          {activeTab === 'client' && <ClientBillingView projectId={currentProjectId} />}
        </div>
      )}
    </div>
  );
};

const MeasurementBookView: React.FC<{ projectId: string }> = ({ projectId }) => {
  const { mbRecords, addMBRecord, deleteMBRecord } = useData();
  const { user } = useAuth();
  const [showAdd, setShowAdd] = useState(false);
  const [newMB, setNewMB] = useState<Partial<MBRecord>>({
    description: '', nos: 1, length: 1, breadth: 1, depth: 1, date: new Date().toISOString().split('T')[0], type: 'Vendor'
  });

  const isAdmin = user?.role === 'ADMIN';
  const filteredRecords = mbRecords.filter(r => r.projectId === projectId);

  const calculateQty = (nos: number, l: number, b: number, d: number) => {
    return parseFloat((nos * l * b * d).toFixed(3));
  };

  const handleAdd = () => {
    if (!newMB.description || !projectId) return;
    const userId = user?.id || 'SYSTEM';
    const now = new Date().toISOString();
    const qty = calculateQty(newMB.nos || 1, newMB.length || 1, newMB.breadth || 1, newMB.depth || 1);
    addMBRecord({
      ...newMB,
      id: `MB-${Date.now()}`,
      projectId,
      quantity: qty,
      unit: 'Cum',
      createdAt: now,
      updatedAt: now,
      createdBy: userId,
      updatedBy: userId
    } as MBRecord);
    setShowAdd(false);
    setNewMB({ description: '', nos: 1, length: 1, breadth: 1, depth: 1, date: new Date().toISOString().split('T')[0], type: 'Vendor' });
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">Historical MB Registry</h3>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 uppercase">
          <Plus size={14} /> Log Entry
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase">Date</th>
              <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase">Description</th>
              <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase">Dimen (L x B x D)</th>
              <th className="px-6 py-3 text-right text-[10px] font-black text-slate-400 uppercase">Qty (3-Dec)</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
             {showAdd && (
              <tr className="bg-indigo-50/50 animate-fade-in-down">
                <td className="px-4 py-3">
                  <input 
                    type="date" 
                    value={newMB.date} 
                    max={isAdmin ? undefined : new Date().toISOString().split('T')[0]}
                    onChange={e => setNewMB({...newMB, date: e.target.value})} 
                    className="w-full text-xs font-bold p-2 border border-slate-200 rounded-xl bg-white text-slate-900" 
                  />
                </td>
                <td className="px-4 py-3">
                  <input type="text" placeholder="Work description..." value={newMB.description} onChange={e => setNewMB({...newMB, description: e.target.value})} className="w-full text-xs font-bold p-2 border border-slate-200 rounded-xl bg-white text-slate-900" />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 justify-center">
                    <input type="number" step="0.001" placeholder="L" value={newMB.length} onChange={e => setNewMB({...newMB, length: parseFloat(e.target.value)})} className="w-12 text-center text-xs font-bold p-2 border border-slate-200 rounded-xl bg-white text-slate-900" />
                    <input type="number" step="0.001" placeholder="B" value={newMB.breadth} onChange={e => setNewMB({...newMB, breadth: parseFloat(e.target.value)})} className="w-12 text-center text-xs font-bold p-2 border border-slate-200 rounded-xl bg-white text-slate-900" />
                    <input type="number" step="0.001" placeholder="D" value={newMB.depth} onChange={e => setNewMB({...newMB, depth: parseFloat(e.target.value)})} className="w-12 text-center text-xs font-bold p-2 border border-slate-200 rounded-xl bg-white text-slate-900" />
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-xs font-black text-indigo-700 font-mono">
                  {calculateQty(newMB.nos||1, newMB.length||0, newMB.breadth||0, newMB.depth||0).toFixed(3)}
                </td>
                <td className="px-4 py-3 text-center">
                    <button onClick={handleAdd} className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg mr-1"><Save size={14}/></button>
                    <button onClick={() => setShowAdd(false)} className="p-2 bg-white border border-slate-200 text-slate-400 rounded-xl"><X size={14}/></button>
                </td>
              </tr>
            )}
            {filteredRecords.map(record => (
              <tr key={record.id} className="hover:bg-slate-50 group transition-colors">
                <td className="px-6 py-4 text-xs font-mono font-bold text-slate-400 uppercase">{record.date}</td>
                <td className="px-6 py-4">
                  <div className="text-sm font-black text-slate-800">{record.description}</div>
                  <div className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest">{record.type} Measurement</div>
                  {record.billId && <div className="text-[8px] bg-emerald-100 text-emerald-700 inline-block px-1 rounded font-black mt-1 uppercase">Billed: {record.billId}</div>}
                </td>
                <td className="px-6 py-4 text-center text-xs font-bold text-slate-400">
                  {record.length.toFixed(3)}m × {record.breadth.toFixed(3)}m × {record.depth.toFixed(3)}m
                </td>
                <td className="px-6 py-4 text-right text-sm font-black text-slate-900 font-mono">{record.quantity.toFixed(3)} {record.unit}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => deleteMBRecord(record.id)} className="text-slate-200 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const LaborBillingView = ({ projectId }: any) => {
  const { employees, attendance, bills, addBill } = useData();
  const { user } = useAuth();
  const [showGenerate, setShowGenerate] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [periodFrom, setPeriodFrom] = useState(new Date(new Date().setDate(1)).toISOString().split('T')[0]);
  const [periodTo, setPeriodTo] = useState(new Date().toISOString().split('T')[0]);

  const previousBills = bills.filter(b => b.projectId === projectId && b.type === 'Labor');

  const unbilledAttendance = useMemo(() => {
    return attendance.filter(a => 
      a.projectId === projectId && 
      !a.billId && 
      a.status === 'Present' &&
      a.date >= periodFrom && 
      a.date <= periodTo
    );
  }, [attendance, projectId, periodFrom, periodTo]);

  const billTotal = useMemo(() => {
    return unbilledAttendance.reduce((sum, a) => {
      const emp = employees.find(e => e.id === a.employeeId);
      const base = emp?.dailyWage || 0;
      const ot = (a.overtimeHours || 0) * (base / 8) * (emp?.otRateMultiplier || 1.0);
      return sum + base + ot;
    }, 0);
  }, [unbilledAttendance, employees]);

  const handleGenerate = () => {
    if (unbilledAttendance.length === 0) {
      alert("No unbilled attendance found for the selected period.");
      return;
    }

    const billId = `LB-${Date.now()}`;
    const now = new Date().toISOString();
    const userId = user?.id || 'SYSTEM';
    // Fix: Added required 'qty' field to items
    const newBill: BillAbstract = {
      id: billId,
      projectId,
      type: 'Labor',
      periodFrom,
      periodTo,
      billDate: now.split('T')[0],
      billNumber: `BN-${Math.floor(Math.random() * 9000) + 1000}`,
      items: [{
        description: `Labour Charges for ${unbilledAttendance.length} man-days`,
        qty: unbilledAttendance.length,
        prevQty: 0,
        currQty: unbilledAttendance.length,
        totalQty: unbilledAttendance.length,
        rate: billTotal / (unbilledAttendance.length || 1),
        amount: billTotal
      }],
      totalAmount: billTotal,
      deductions: 0,
      netPayable: Math.ceil(billTotal / 10) * 10,
      status: 'Draft',
      createdAt: now,
      updatedAt: now,
      createdBy: userId,
      updatedBy: userId
    };

    addBill(newBill, unbilledAttendance.map(a => a.id));
    setShowGenerate(false);
    setShowHistory(true);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">Labour Billing Control</h3>
          <div className="flex gap-2">
            <button 
              onClick={() => { setShowHistory(!showHistory); setShowGenerate(false); }} 
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all uppercase ${showHistory ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'}`}
            >
              <History size={14} /> Previous Bills
            </button>
            <button 
              onClick={() => { setShowGenerate(!showGenerate); setShowHistory(false); }} 
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all uppercase ${showGenerate ? 'bg-emerald-600 text-white shadow-lg' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'}`}
            >
              <Plus size={14} /> Generate New Bill
            </button>
          </div>
        </div>

        {showGenerate && (
          <div className="p-8 animate-fade-in-up">
            <div className="max-w-xl mx-auto space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Period From</label>
                  <input type="date" value={periodFrom} onChange={e => setPeriodFrom(e.target.value)} className="w-full px-4 py-2 border rounded-xl text-xs font-bold bg-white text-slate-900" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Period To</label>
                  <input type="date" value={periodTo} onChange={e => setPeriodTo(e.target.value)} className="w-full px-4 py-2 border rounded-xl text-xs font-bold bg-white text-slate-900" />
                </div>
              </div>
              
              <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Unbilled Muster Found</p>
                  <h4 className="text-3xl font-black text-indigo-700">{unbilledAttendance.length} man-days</h4>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Estimated Payout (U10)</p>
                  <h4 className="text-3xl font-black text-indigo-700">₹ {Math.ceil(billTotal / 10) * 10}</h4>
                </div>
              </div>

              <button 
                onClick={handleGenerate}
                disabled={unbilledAttendance.length === 0}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Certify & Create Bill Entry
              </button>
            </div>
          </div>
        )}

        {showHistory && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase">Bill No</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase">Period</th>
                  <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase">Records</th>
                  <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase">Net Payable</th>
                  <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-50">
                {previousBills.map(bill => (
                  <tr key={bill.id} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                    <td className="px-6 py-4 text-xs font-black text-indigo-600 font-mono">{bill.billNumber}</td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-bold text-slate-800">{bill.periodFrom} to {bill.periodTo}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Dated: {bill.billDate}</p>
                    </td>
                    {/* Fix: safely access currQty from the updated interface */}
                    <td className="px-6 py-4 text-center text-xs font-bold text-slate-400">{bill.items[0]?.currQty || bill.items[0]?.qty} Muster</td>
                    <td className="px-6 py-4 text-right text-sm font-black text-slate-900 font-mono">₹ {bill.netPayable.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-[9px] font-black uppercase">{bill.status}</span>
                    </td>
                  </tr>
                ))}
                {previousBills.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-20 text-center text-slate-300 italic text-sm">No historical bills found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const VendorBillingView = ({ projectId }: any) => {
  const { vendors, mbRecords, bills, addBill } = useData();
  const { user } = useAuth();
  const [showGenerate, setShowGenerate] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [vendorId, setVendorId] = useState('');
  const [periodFrom, setPeriodFrom] = useState(new Date(new Date().setDate(1)).toISOString().split('T')[0]);
  const [periodTo, setPeriodTo] = useState(new Date().toISOString().split('T')[0]);

  const previousBills = bills.filter(b => b.projectId === projectId && b.type === 'Vendor' && (vendorId ? b.vendorId === vendorId : true));

  const unbilledMB = useMemo(() => {
    return mbRecords.filter(mb => 
      mb.projectId === projectId && 
      mb.type === 'Vendor' &&
      !mb.billId &&
      (vendorId ? mb.vendorId === vendorId : true) &&
      mb.date >= periodFrom && 
      mb.date <= periodTo
    );
  }, [mbRecords, projectId, vendorId, periodFrom, periodTo]);

  const billTotal = useMemo(() => {
    // In a real app, you'd match these with BOQ/Item rates. Mocking as a simple product for demo.
    return unbilledMB.reduce((sum, mb) => sum + (mb.quantity * 100), 0);
  }, [unbilledMB]);

  const handleGenerate = () => {
    if (unbilledMB.length === 0) {
      alert("No unbilled measurements found for the selected period/vendor.");
      return;
    }

    const billId = `VB-${Date.now()}`;
    const now = new Date().toISOString();
    const userId = user?.id || 'SYSTEM';
    // Fix: Added required 'qty' field to items
    const newBill: BillAbstract = {
      id: billId,
      projectId,
      vendorId: vendorId || undefined,
      type: 'Vendor',
      periodFrom,
      periodTo,
      billDate: now.split('T')[0],
      billNumber: `VB-${Math.floor(Math.random() * 9000) + 1000}`,
      items: unbilledMB.map(mb => ({
        description: mb.description,
        qty: mb.quantity,
        prevQty: 0,
        currQty: mb.quantity,
        totalQty: mb.quantity,
        rate: 100, // Mock rate
        amount: mb.quantity * 100
      })),
      totalAmount: billTotal,
      deductions: 0,
      netPayable: Math.ceil(billTotal / 10) * 10,
      status: 'Draft',
      createdAt: now,
      updatedAt: now,
      createdBy: userId,
      updatedBy: userId
    };

    addBill(newBill, unbilledMB.map(mb => mb.id));
    setShowGenerate(false);
    setShowHistory(true);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-4">
            <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">Vendor Billing Registry</h3>
            <select 
              value={vendorId} 
              onChange={e => setVendorId(e.target.value)} 
              className="px-3 py-1 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase text-slate-600"
            >
              <option value="">All Vendors</option>
              {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => { setShowHistory(!showHistory); setShowGenerate(false); }} 
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all uppercase ${showHistory ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'}`}
            >
              <History size={14} /> Bill History
            </button>
            <button 
              onClick={() => { setShowGenerate(!showGenerate); setShowHistory(false); }} 
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all uppercase ${showGenerate ? 'bg-orange-600 text-white shadow-lg' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'}`}
            >
              <Plus size={14} /> New Abstract
            </button>
          </div>
        </div>

        {showGenerate && (
          <div className="p-8 animate-fade-in-up">
            <div className="max-w-xl mx-auto space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Period From</label>
                  <input type="date" value={periodFrom} onChange={e => setPeriodFrom(e.target.value)} className="w-full px-4 py-2 border rounded-xl text-xs font-bold bg-white text-slate-900" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Period To</label>
                  <input type="date" value={periodTo} onChange={e => setPeriodTo(e.target.value)} className="w-full px-4 py-2 border rounded-xl text-xs font-bold bg-white text-slate-900" />
                </div>
              </div>
              
              <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100 flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest">Unbilled Measurements</p>
                  <h4 className="text-3xl font-black text-orange-700">{unbilledMB.length} entries</h4>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest">Certifiable Value (U10)</p>
                  <h4 className="text-3xl font-black text-orange-700">₹ {Math.ceil(billTotal / 10) * 10}</h4>
                </div>
              </div>

              <button 
                onClick={handleGenerate}
                disabled={unbilledMB.length === 0}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Certify measurement abstract
              </button>
            </div>
          </div>
        )}

        {showHistory && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase">Abstract No</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase">Vendor</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase">Period</th>
                  <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase">Amount</th>
                  <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-50">
                {previousBills.map(bill => (
                  <tr key={bill.id} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                    <td className="px-6 py-4 text-xs font-black text-orange-600 font-mono">{bill.billNumber}</td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-bold text-slate-800">{vendors.find(v => v.id === bill.vendorId)?.name || 'General'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-bold text-slate-800">{bill.periodFrom} to {bill.periodTo}</p>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-black text-slate-900 font-mono">₹ {bill.netPayable.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-[9px] font-black uppercase">{bill.status}</span>
                    </td>
                  </tr>
                ))}
                {previousBills.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-20 text-center text-slate-300 italic text-sm">No historical abstracts found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const ClientBillingView = ({ projectId }: any) => {
  const { mbRecords, bills, projects } = useData();
  const project = projects.find(p => p.id === projectId);
  const previousBills = bills.filter(b => b.projectId === projectId && b.type === 'Client');

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">Client RA Bill History</h3>
          <button className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 uppercase">
            <Plus size={14} /> Generate Draft RA
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase">RA No</th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase">Client</th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase">Period</th>
                <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase">Bill Value</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-50">
              {previousBills.map(bill => (
                <tr key={bill.id} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                  <td className="px-6 py-4 text-xs font-black text-indigo-600 font-mono">{bill.billNumber}</td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-bold text-slate-800">{project?.clientName}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-bold text-slate-800">{bill.periodFrom} to {bill.periodTo}</p>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-slate-900 font-mono">₹ {bill.netPayable.toFixed(2)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-[9px] font-black uppercase">{bill.status}</span>
                  </td>
                </tr>
              ))}
              {previousBills.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center text-slate-300 italic text-sm">No RA Bills generated yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-10 text-center bg-indigo-600 rounded-3xl shadow-xl shadow-indigo-100 text-white animate-fade-in">
        <FileText size={48} className="mx-auto text-indigo-200 mb-4" />
        <h3 className="text-xl font-black uppercase tracking-tight">RA Engine Summary</h3>
        <p className="text-indigo-100 max-w-md mx-auto mt-2 text-sm font-medium">Measurement accuracy: 3-decimals. All financial abstracts are auto-rounded to nearest 10 for streamlined site accounting.</p>
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, icon: Icon, label }: any) => (
  <button
    onClick={onClick}
    className={`flex-1 flex items-center justify-center py-3 px-6 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all whitespace-nowrap gap-2 ${
      active ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 scale-[1.02]' : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/50'
    }`}
  >
    <Icon size={16} />
    {label}
  </button>
);
