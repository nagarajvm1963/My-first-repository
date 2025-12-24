
import React, { useState } from 'react';
// Fix: Replace 'Invoice' with 'BillAbstract'
import { BillAbstract, Project } from '../types';
import { Download, Plus, Filter, Wallet, ArrowUpRight, ArrowDownRight, TrendingUp, Building2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';

const formatINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
};

export const FinanceModule: React.FC = () => {
  // Fix: Use 'bills' instead of 'invoices'
  const { bills, projects, boqItems, selectedProjectId } = useData();
  const [activeSubTab, setActiveSubTab] = useState<'invoices' | 'cashflow' | 'fund_requests'>('invoices');

  // Fix: Use 'bills' instead of 'invoices'
  const projectBills = selectedProjectId 
    ? bills.filter(inv => inv.projectId === selectedProjectId)
    : bills;

  const totalFundRequirement = boqItems
    .filter(i => selectedProjectId ? i.projectId === selectedProjectId : true)
    .reduce((acc, curr) => acc + (curr.quantity * curr.rate), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Project Financial Control</h2>
          <p className="text-slate-500 text-sm font-medium italic">Monitor budget health and transaction history.</p>
        </div>
        <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm uppercase tracking-widest">
                <Download size={14} /> Export
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 rounded-xl text-xs font-bold text-white hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100 uppercase tracking-widest">
                <Plus size={14} /> New Invoice
            </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-1.5 flex gap-1">
          <SubTabNav active={activeSubTab === 'invoices'} onClick={() => setActiveSubTab('invoices')} label="Client Invoices" />
          <SubTabNav active={activeSubTab === 'cashflow'} onClick={() => setActiveSubTab('cashflow')} label="Project Cash Flow" />
          <SubTabNav active={activeSubTab === 'fund_requests'} onClick={() => setActiveSubTab('fund_requests')} label="Monthly Indents" />
      </div>

      {activeSubTab === 'invoices' && (
        <div className="bg-white shadow-sm hover:shadow-md transition-shadow duration-300 rounded-3xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Building2 size={16} className="text-indigo-600" />
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      {selectedProjectId ? `Filtering by ${projects.find(p => p.id === selectedProjectId)?.name}` : 'All Projects'}
                    </span>
                </div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total: {projectBills.length} Invoices</div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50">
                    <tr>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-wider">Invoice Ref</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-wider">Client Details</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-wider">Bill Date</th>
                    <th className="px-6 py-4 text-right text-[10px] font-black text-slate-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-4 text-center text-[10px] font-black text-slate-500 uppercase tracking-wider">Status</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-50">
                    {projectBills.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-slate-50 transition-colors cursor-pointer">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-indigo-600">{invoice.id}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            {/* Fix: Fetch project name to display client/project details */}
                            <p className="text-sm font-bold text-slate-800">{projects.find(p => p.id === invoice.projectId)?.clientName || 'N/A'}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">PRJ ID: {invoice.projectId}</p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-slate-400 font-mono uppercase">{invoice.billDate}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-black text-slate-900">{formatINR(invoice.totalAmount)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          {/* Fix: Changed 'Pending' to 'Draft' to match valid types */}
                          <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full 
                              ${invoice.status === 'Paid' ? 'bg-emerald-500 text-white' : 
                              invoice.status === 'Draft' ? 'bg-indigo-500 text-white' : 
                              'bg-rose-500 text-white'}`}>
                              {invoice.status}
                          </span>
                        </td>
                    </tr>
                    ))}
                    {projectBills.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-20 text-center text-slate-300 italic text-sm">No invoice data found for the current selection.</td>
                      </tr>
                    )}
                </tbody>
              </table>
            </div>
        </div>
      )}

      {activeSubTab === 'cashflow' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2 uppercase tracking-tight">
                    <TrendingUp className="text-indigo-600" size={20} /> 
                    Cash Provisions
                  </h3>
                  <div className="space-y-4">
                      {projects.map(p => {
                          const req = boqItems.filter(i => i.projectId === p.id).reduce((s, i) => s + (i.quantity * i.rate), 0);
                          return (
                              <div key={p.id} className={`flex justify-between items-center p-5 rounded-3xl border transition-all ${p.id === selectedProjectId ? 'border-indigo-500 bg-indigo-50/30' : 'border-slate-100 hover:bg-slate-50'}`}>
                                  <div>
                                      <p className="font-black text-slate-800 text-sm">{p.name}</p>
                                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Start: {p.startDate}</p>
                                  </div>
                                  <div className="text-right">
                                      <p className="text-lg font-black text-indigo-700">{formatINR(req)}</p>
                                      <p className="text-[10px] text-indigo-300 font-black uppercase tracking-tight">Est. Budget</p>
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              </div>
              <div className="bg-slate-900 text-white p-10 rounded-3xl shadow-2xl flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 p-8 opacity-5">
                    <Wallet size={200} />
                  </div>
                  <div className="relative z-10">
                    <h3 className="text-xl font-black text-indigo-400 uppercase tracking-widest mb-2">Aggregate Fund Load</h3>
                    <p className="text-slate-400 text-sm font-medium">Provisioning across all project resource requirements.</p>
                  </div>
                  <div className="mt-12 relative z-10">
                      <p className="text-6xl font-black text-white">{formatINR(totalFundRequirement)}</p>
                      <div className="flex gap-4 mt-10">
                          <div className="bg-white/5 backdrop-blur-md p-5 rounded-3xl flex-1 border border-white/10">
                              <ArrowUpRight className="text-emerald-400 mb-2" size={24} />
                              <p className="text-[10px] font-black opacity-40 uppercase tracking-widest">Liquidity Gap</p>
                              <p className="font-black text-xl">Healthy</p>
                          </div>
                          <div className="bg-white/5 backdrop-blur-md p-5 rounded-3xl flex-1 border border-white/10">
                              <ArrowDownRight className="text-amber-400 mb-2" size={24} />
                              <p className="text-[10px] font-black opacity-40 uppercase tracking-widest">Project Overheads</p>
                              <p className="font-black text-xl">14.2%</p>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {activeSubTab === 'fund_requests' && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-20 text-center">
              <Wallet size={64} className="mx-auto mb-4 text-slate-100" />
              <h3 className="text-xl font-black text-slate-800">Monthly Indent Processing</h3>
              <p className="text-slate-500 font-medium max-w-md mx-auto mt-2">Work Order based fund requests and site imprest requests will appear here after site managers initialize the monthly cycle.</p>
              <button className="mt-8 px-10 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">Trigger Budget Cycle</button>
          </div>
      )}
    </div>
  );
};

const SubTabNav = ({ active, onClick, label }: any) => (
  <button
    onClick={onClick}
    className={`flex-1 py-3 px-6 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all ${
      active ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-500 hover:bg-slate-100'
    }`}
  >
    {label}
  </button>
);
