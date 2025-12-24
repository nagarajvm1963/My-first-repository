
import React, { useState } from 'react';
import { 
  Plus, Save, Trash2, Calculator, Layers, Box, TrendingUp, X, Search, Edit3, PieChart
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { BOQItem, SORItem, RateAnalysis } from '../types';

export const EstimationModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'boq' | 'analysis'>('boq');
  const { selectedProjectId, boqItems, sorMaster, addBOQItem, updateBOQItem, deleteBOQItem } = useData();
  const { user } = useAuth();
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [analyzingItem, setAnalyzingItem] = useState<BOQItem | null>(null);

  const currentProjectBOQ = boqItems.filter(item => item.projectId === selectedProjectId);
  const totalEstimation = currentProjectBOQ.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  
  const roundedGrandTotal = Math.ceil(totalEstimation / 10) * 10;

  const filteredSOR = sorMaster.filter(item => 
    item.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.code.includes(searchTerm)
  );

  const handleAddToBOQ = (sor: SORItem) => {
    if (!selectedProjectId) return;
    const now = new Date().toISOString();
    const userId = user?.id || 'SYSTEM';
    const newItem: BOQItem = {
      id: `BOQ-${Date.now()}`,
      projectId: selectedProjectId,
      type: sor.category.toLowerCase(),
      description: sor.description,
      unit: sor.unit,
      quantity: 0,
      rate: sor.rate,
      rateAnalysis: sor.rateAnalysis,
      createdAt: now, updatedAt: now, createdBy: userId, updatedBy: userId
    };
    addBOQItem(newItem);
    setIsAddingItem(false);
  };

  if (!selectedProjectId) {
    return (
      <div className="flex flex-col items-center justify-center p-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
        <Layers size={64} className="text-slate-300 mb-4" />
        <h2 className="text-xl font-bold text-slate-800 uppercase tracking-widest">No Project Context</h2>
        <p className="text-slate-500 mt-2">Please select a project from the global switcher to manage estimations.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Estimation & BOQ</h2>
          <p className="text-slate-500 text-sm font-medium italic">High-precision rate analysis and quantity surveying.</p>
        </div>
        <div className="flex gap-2">
          <button 
             onClick={() => setActiveTab(activeTab === 'boq' ? 'analysis' : 'boq')}
             className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'analysis' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'}`}
          >
            <Calculator size={14} /> {activeTab === 'analysis' ? 'Back to BOQ' : 'Rate Analytics'}
          </button>
          <button 
            onClick={() => setIsAddingItem(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-lg"
          >
            <Plus size={14} /> Import SOR
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden shadow-2xl">
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Aggregate Estimate</p>
              <h3 className="text-4xl font-black mt-2">₹ {roundedGrandTotal.toLocaleString('en-IN')}</h3>
              <p className="text-xs text-white/40 mt-1 font-mono italic">Raw: ₹ {totalEstimation.toFixed(2)}</p>
           </div>
        </div>

        <div className="lg:col-span-3">
          {activeTab === 'boq' ? (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Description</th>
                        <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase">Qty</th>
                        <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase">Rate</th>
                        <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase">Amount</th>
                        <th className="px-6 py-4"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                        {currentProjectBOQ.map(item => (
                        <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                            <td className="px-6 py-4">
                                <p className="text-sm font-bold text-slate-800">{item.description}</p>
                                <p className="text-[10px] text-indigo-500 font-bold uppercase">{item.unit}</p>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <input 
                                    type="number" step="0.001" value={item.quantity}
                                    onChange={(e) => updateBOQItem(item.id, { quantity: parseFloat(e.target.value) || 0 })}
                                    className="w-20 text-center text-xs font-black border rounded p-1"
                                />
                            </td>
                            <td className="px-6 py-4 text-right font-bold">₹ {item.rate.toFixed(2)}</td>
                            <td className="px-6 py-4 text-right text-sm font-black text-slate-900">₹ {(item.quantity * item.rate).toFixed(2)}</td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                    <button 
                                        onClick={() => { setAnalyzingItem(item); setActiveTab('analysis'); }}
                                        className="text-indigo-600 hover:bg-indigo-50 p-1 rounded text-[10px] font-bold uppercase"
                                    >
                                        Analysis
                                    </button>
                                    <button onClick={() => deleteBOQItem(item.id)} className="text-rose-500 p-1"><Trash2 size={16} /></button>
                                </div>
                            </td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
            </div>
          ) : (
            <InteractiveRateAnalysis 
                item={analyzingItem || currentProjectBOQ[0]} 
                onSave={(analysis) => {
                    if (analyzingItem) {
                        const newRate = analysis.material + analysis.labor + analysis.machinery + analysis.overhead + analysis.profit;
                        updateBOQItem(analyzingItem.id, { rateAnalysis: analysis, rate: newRate });
                        setActiveTab('boq');
                    }
                }}
                onBack={() => setActiveTab('boq')}
            />
          )}
        </div>
      </div>

      {isAddingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl h-[70vh] flex flex-col overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-black uppercase">Global SOR Registry</h3>
              <button onClick={() => setIsAddingItem(false)}><X size={24} /></button>
            </div>
            <div className="p-4 bg-white border-b">
              <input 
                type="text" placeholder="Search SOR code or description..." value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border rounded-xl text-sm font-bold"
              />
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left">
                <tbody>
                  {filteredSOR.map(item => (
                    <tr key={item.id} className="hover:bg-indigo-50 transition-colors cursor-pointer" onClick={() => handleAddToBOQ(item)}>
                      <td className="px-6 py-4 text-xs font-black text-indigo-600 font-mono">{item.code}</td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-800">{item.description}</td>
                      <td className="px-6 py-4 text-right text-sm font-black text-slate-900">₹ {item.rate.toFixed(2)}</td>
                      <td className="px-6 py-4"><Plus size={16} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const InteractiveRateAnalysis = ({ item, onSave, onBack }: { item: BOQItem; onSave: (analysis: RateAnalysis) => void; onBack: () => void }) => {
    // Fix: Default empty object check
    const [analysis, setAnalysis] = useState<RateAnalysis>(item?.rateAnalysis || { material: 0, labor: 0, machinery: 0, overhead: 0, profit: 0 });

    const total = analysis.material + analysis.labor + analysis.machinery + analysis.overhead + analysis.profit;

    const handleUpdate = (key: keyof RateAnalysis, val: string) => {
        setAnalysis(prev => ({ ...prev, [key]: parseFloat(val) || 0 }));
    };

    if (!item) return <div className="p-10 text-center text-slate-400">Select an item to analyze.</div>;

    return (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in-up">
            <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Manual Rate Analysis Breakdown</h3>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">ITEM: {item.description}</p>
                </div>
                <button onClick={onBack} className="p-2 hover:bg-slate-200 rounded-full text-slate-400"><X size={20}/></button>
            </div>
            
            <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-6">
                    <AnalysisInput label="Material Component" value={analysis.material} onChange={(v: string) => handleUpdate('material', v)} color="border-indigo-500" />
                    <AnalysisInput label="Labor Component" value={analysis.labor} onChange={(v: string) => handleUpdate('labor', v)} color="border-amber-500" />
                    <AnalysisInput label="Plant & Machinery" value={analysis.machinery} onChange={(v: string) => handleUpdate('machinery', v)} color="border-emerald-500" />
                    <AnalysisInput label="Profit & Overheads" value={analysis.profit + analysis.overhead} onChange={(v: string) => handleUpdate('profit', v)} color="border-rose-500" />
                    
                    <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Derived Unit Rate</p>
                            <span className="text-2xl font-black text-indigo-700">₹ {total.toFixed(2)}</span>
                        </div>
                        <button onClick={() => onSave(analysis)} className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center gap-2">
                            <Save size={16} /> Update BOQ
                        </button>
                    </div>
                </div>

                <div className="bg-slate-900 rounded-3xl p-8 text-white flex flex-col justify-center">
                    <h4 className="text-xl font-black text-indigo-400 uppercase tracking-widest mb-6">Component View</h4>
                    <div className="space-y-4">
                        <StatBar label="Materials" val={analysis.material} total={total} color="bg-indigo-400" />
                        <StatBar label="Labor" val={analysis.labor} total={total} color="bg-amber-400" />
                        <StatBar label="Machinery" val={analysis.machinery} total={total} color="bg-emerald-400" />
                        <StatBar label="Profit" val={analysis.profit} total={total} color="bg-rose-400" />
                    </div>
                </div>
            </div>
        </div>
    );
};

const AnalysisInput = ({ label, value, onChange, color }: any) => (
    <div>
        <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block tracking-widest">{label}</label>
        <div className="relative">
            <span className="absolute left-4 top-3.5 text-slate-300 font-bold text-sm">₹</span>
            <input 
                type="number" step="0.01" value={value}
                onChange={(e) => onChange(e.target.value)}
                className={`w-full bg-white border-2 ${color} rounded-xl p-3 pl-8 text-sm font-black text-slate-900 focus:ring-4 focus:ring-slate-100 transition-all shadow-inner`}
            />
        </div>
    </div>
);

const StatBar = ({ label, val, total, color }: any) => {
    const percent = total > 0 ? (val / total) * 100 : 0;
    return (
        <div>
            <div className="flex justify-between text-[10px] font-black uppercase mb-1 text-slate-400">
                <span>{label}</span>
                <span>{percent.toFixed(1)}%</span>
            </div>
            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div className={`h-full ${color}`} style={{ width: `${percent}%` }}></div>
            </div>
        </div>
    );
}
