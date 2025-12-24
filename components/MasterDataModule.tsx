
import React, { useState, useEffect } from 'react';
import { 
  Users, Truck, Database, Search, Plus, Download, 
  MapPin, Package, Wrench, X, Wallet, ShieldCheck, Save, Trash2, Edit, Filter, RotateCcw
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { SORItem, WageCategory, LocationMaster, EquipmentMaster, FinancialAccount, Client, Vendor, MaterialMaster } from '../types';

type MasterTab = 'commercial' | 'geographic' | 'items' | 'sor' | 'finance';

export const MasterDataModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<MasterTab>('commercial');
  const [subTab, setSubTab] = useState<string>('vendors');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [showFilters, setShowFilters] = useState(false);
  
  const { 
    clients, vendors, locations, materialMaster, sorMaster, wageCategories, 
    equipment, accounts, exportToCSV, saveEntity, deleteEntity
  } = useData();

  // Reset filters when switching sub-tabs
  useEffect(() => {
    setFilters({});
  }, [subTab]);

  const getSubTabData = () => {
      let data: any[] = [];
      switch(subTab) {
          case 'vendors': data = vendors; break;
          case 'clients': data = clients; break;
          case 'locations': data = locations; break;
          case 'materials': data = materialMaster; break;
          case 'sor': data = sorMaster; break;
          case 'assets': data = equipment; break;
          case 'coa': data = accounts; break;
          case 'wages': data = wageCategories; break;
      }

      // Apply Advanced Filters
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          data = data.filter(item => String(item[key]) === filters[key]);
        }
      });

      // Apply Search Term
      if (!searchTerm) return data;
      return data.filter(item => 
          JSON.stringify(item).toLowerCase().includes(searchTerm.toLowerCase())
      );
  };

  const handleSave = (type: string, data: any) => {
      saveEntity(type, data);
      setEditingId(null);
  };

  const updateFilter = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchTerm('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Master Registry</h2>
          <p className="text-slate-500 text-sm font-medium italic">Centrally synchronized construction data hub.</p>
        </div>
        <div className="flex gap-2">
            <button onClick={() => exportToCSV(getSubTabData(), `nexus_master_${subTab}`)} className="bg-white text-slate-600 border border-slate-300 px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 flex items-center gap-2">
                <Download size={14} /> Export CSV
            </button>
            <button 
                onClick={() => setEditingId('new')}
                className="bg-indigo-600 text-white px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2"
            >
                <Plus size={16} /> Add Entry
            </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        <MasterTabButton active={activeTab === 'commercial'} onClick={() => { setActiveTab('commercial'); setSubTab('vendors'); }} icon={Users} label="Commercial" />
        <MasterTabButton active={activeTab === 'geographic'} onClick={() => { setActiveTab('geographic'); setSubTab('locations'); }} icon={MapPin} label="Geography" />
        <MasterTabButton active={activeTab === 'items'} onClick={() => { setActiveTab('items'); setSubTab('materials'); }} icon={Package} label="Resources" />
        <MasterTabButton active={activeTab === 'sor'} onClick={() => { setActiveTab('sor'); setSubTab('sor'); }} icon={Database} label="SOR Master" />
        <MasterTabButton active={activeTab === 'finance'} onClick={() => { setActiveTab('finance'); setSubTab('coa'); }} icon={Wallet} label="Financials" />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-64 flex-shrink-0 space-y-1">
          <div className="p-3 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Registry Sub-groups</div>
          {activeTab === 'commercial' && (
            <>
              <SubTabButton active={subTab === 'vendors'} onClick={() => setSubTab('vendors')} label="Vendor Directory" />
              <SubTabButton active={subTab === 'clients'} onClick={() => setSubTab('clients')} label="Client Master" />
              <SubTabButton active={subTab === 'wages'} onClick={() => setSubTab('wages')} label="Labour Wage Master" />
            </>
          )}
          {activeTab === 'geographic' && (
            <SubTabButton active={subTab === 'locations'} onClick={() => setSubTab('locations')} label="Site Locations" />
          )}
          {activeTab === 'items' && (
            <>
              <SubTabButton active={subTab === 'materials'} onClick={() => setSubTab('materials')} label="Material Catalog" />
              <SubTabButton active={subTab === 'assets'} onClick={() => setSubTab('assets')} label="Fixed Assets" />
            </>
          )}
          {activeTab === 'sor' && (
              <SubTabButton active={subTab === 'sor'} onClick={() => setSubTab('sor')} label="Schedule of Rates" />
          )}
          {activeTab === 'finance' && (
              <SubTabButton active={subTab === 'coa'} onClick={() => setSubTab('coa')} label="Chart of Accounts" />
          )}
        </div>

        <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col min-h-[550px]">
           <div className="p-4 bg-slate-50 border-b border-slate-100 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-4 top-3 text-slate-400" size={16} />
                  <input 
                    type="text" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={`Search global registry...`} 
                    className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-2xl text-sm font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className={`p-2.5 rounded-xl border transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${showFilters || Object.keys(filters).length > 0 ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                  >
                    <Filter size={16} />
                    {Object.keys(filters).filter(k => filters[k]).length > 0 && (
                      <span className="bg-indigo-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] animate-pulse">
                        {Object.keys(filters).filter(k => filters[k]).length}
                      </span>
                    )}
                    Filters
                  </button>
                  <div className="h-10 w-px bg-slate-200 mx-1 hidden sm:block"></div>
                  <div className="hidden sm:flex items-center gap-2 text-[10px] font-black uppercase text-slate-400">
                    <ShieldCheck size={14} className="text-emerald-500" /> Data Sync
                  </div>
                </div>
              </div>

              {/* Advanced Filter Bar */}
              {(showFilters || Object.keys(filters).filter(k => filters[k]).length > 0) && (
                <div className="flex flex-wrap items-center gap-3 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 animate-fade-in-down">
                  <FilterOptions subTab={subTab} filters={filters} onUpdate={updateFilter} />
                  <button 
                    onClick={clearFilters}
                    className="ml-auto flex items-center gap-1.5 text-[10px] font-black uppercase text-rose-500 hover:text-rose-600 transition-colors"
                  >
                    <RotateCcw size={14} /> Clear All
                  </button>
                </div>
              )}
           </div>
           
           <div className="overflow-x-auto">
             <RegistryTable 
               type={subTab} 
               data={getSubTabData()} 
               onEdit={setEditingId} 
               onDelete={(id: string) => deleteEntity(subTab === 'coa' ? 'Account' : subTab.charAt(0).toUpperCase() + subTab.slice(1), id)} 
             />
           </div>
        </div>
      </div>

      {editingId && (
          <MasterEditModal 
            type={subTab} 
            entity={editingId === 'new' ? {} : getSubTabData().find((e: any) => e.id === editingId)} 
            onClose={() => setEditingId(null)}
            onSave={(data: any) => handleSave(subTab === 'coa' ? 'Account' : subTab.charAt(0).toUpperCase() + subTab.slice(1).replace('s', ''), data)}
          />
      )}
    </div>
  );
};

const FilterOptions = ({ subTab, filters, onUpdate }: { subTab: string, filters: Record<string, string>, onUpdate: (k: string, v: string) => void }) => {
  const selectClass = "bg-white border border-indigo-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none min-w-[140px]";
  
  switch(subTab) {
    case 'vendors':
      return (
        <select value={filters.category || ''} onChange={e => onUpdate('category', e.target.value)} className={selectClass}>
          <option value="">All Categories</option>
          <option value="Material">Material</option>
          <option value="Labor">Labor</option>
          <option value="Equipment">Equipment</option>
          <option value="Subcontractor">Subcontractor</option>
        </select>
      );
    case 'clients':
      return (
        <select value={filters.category || ''} onChange={e => onUpdate('category', e.target.value)} className={selectClass}>
          <option value="">All Types</option>
          <option value="Government">Government</option>
          <option value="Private">Private</option>
          <option value="Institutional">Institutional</option>
        </select>
      );
    case 'locations':
      return (
        <select value={filters.region || ''} onChange={e => onUpdate('region', e.target.value)} className={selectClass}>
          <option value="">All Regions</option>
          <option value="North">North</option>
          <option value="South">South</option>
          <option value="East">East</option>
          <option value="West">West</option>
          <option value="Central">Central</option>
        </select>
      );
    case 'materials':
      return (
        <select value={filters.category || ''} onChange={e => onUpdate('category', e.target.value)} className={selectClass}>
          <option value="">All Categories</option>
          <option value="Civil">Civil</option>
          <option value="MEP">MEP</option>
          <option value="Finishing">Finishing</option>
          <option value="General">General</option>
        </select>
      );
    case 'sor':
      return (
        <select value={filters.category || ''} onChange={e => onUpdate('category', e.target.value)} className={selectClass}>
          <option value="">All Disciplines</option>
          <option value="Civil">Civil</option>
          <option value="PHE">PHE</option>
          <option value="Electrical">Electrical</option>
          <option value="HVAC">HVAC</option>
          <option value="Fire">Fire</option>
        </select>
      );
    case 'assets':
      return (
        <div className="flex gap-2">
          <select value={filters.type || ''} onChange={e => onUpdate('type', e.target.value)} className={selectClass}>
            <option value="">All Types</option>
            <option value="Machinery">Machinery</option>
            <option value="Tool">Tool</option>
            <option value="Vehicle">Vehicle</option>
          </select>
          <select value={filters.ownership || ''} onChange={e => onUpdate('ownership', e.target.value)} className={selectClass}>
            <option value="">All Ownership</option>
            <option value="Company">Company Owned</option>
            <option value="Hired">Hired / Rental</option>
          </select>
        </div>
      );
    case 'coa':
      return (
        <select value={filters.group || ''} onChange={e => onUpdate('group', e.target.value)} className={selectClass}>
          <option value="">All Groups</option>
          <option value="Assets">Assets</option>
          <option value="Liabilities">Liabilities</option>
          <option value="Income">Income</option>
          <option value="Expenses">Expenses</option>
        </select>
      );
    case 'wages':
      return (
        <select value={filters.type || ''} onChange={e => onUpdate('type', e.target.value)} className={selectClass}>
          <option value="">All Types</option>
          <option value="Staff">Staff</option>
          <option value="Workman">Workman</option>
        </select>
      );
    default:
      return null;
  }
};

const RegistryTable = ({ type, data, onEdit, onDelete }: any) => {
    if (data.length === 0) return <div className="p-20 text-center text-slate-300 italic">No records found matching filters.</div>;
    
    return (
        <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50 sticky top-0">
                <tr>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase">Primary Info</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase">Secondary Info</th>
                    <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase">Value/ID</th>
                    <th className="px-6 py-4"></th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-50">
                {data.map((item: any) => (
                    <tr key={item.id} className="hover:bg-slate-50 group transition-colors">
                        <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-xs">
                                    {item.name ? item.name.charAt(0) : (item.code ? item.code.charAt(0) : 'E')}
                                </div>
                                <div>
                                    <p className="text-sm font-black text-slate-800">{item.name || item.description}</p>
                                    <p className="text-[10px] font-bold text-indigo-500 uppercase">{item.category || item.group || item.type || 'General'}</p>
                                </div>
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <p className="text-xs font-bold text-slate-600">{item.contactPerson || item.city || item.unit}</p>
                            <p className="text-[10px] text-slate-400">{item.email || item.state || item.hsnCode || item.modelNo}</p>
                        </td>
                        <td className="px-6 py-4 text-right">
                            <p className="text-xs font-black text-slate-900 font-mono">
                                {item.gstin || item.code || (item.standardRate ? `₹${item.standardRate}` : (item.dailyHireRate ? `₹${item.dailyHireRate}/d` : item.id))}
                            </p>
                            {item.balance !== undefined && <p className="text-[10px] font-bold text-emerald-600">Bal: ₹{item.balance.toLocaleString()}</p>}
                            {item.fixedPay !== undefined && <p className="text-[10px] font-bold text-indigo-600">Pay: ₹{item.fixedPay.toLocaleString()}</p>}
                        </td>
                        <td className="px-6 py-4 text-right">
                            <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-all">
                                <button onClick={() => onEdit(item.id)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit size={14}/></button>
                                <button onClick={() => onDelete(item.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 size={14}/></button>
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

const MasterEditModal = ({ type, entity, onClose, onSave }: any) => {
    const [localData, setLocalData] = useState(entity || {});
    
    const renderFields = () => {
        switch(type) {
            case 'materials':
                return (
                    <div className="grid grid-cols-2 gap-4">
                        <Field label="Material Name" val={localData.name} onChange={v => setLocalData({...localData, name: v})} />
                        <Field label="Unit (Bag, Cum, kg)" val={localData.unit} onChange={v => setLocalData({...localData, unit: v})} />
                        <div className="col-span-1">
                          <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Category</label>
                          <select value={localData.category || ''} onChange={e => setLocalData({...localData, category: e.target.value})} className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm font-bold text-slate-900">
                              <option value="Civil">Civil</option>
                              <option value="MEP">MEP</option>
                              <option value="Finishing">Finishing</option>
                              <option value="General">General</option>
                          </select>
                        </div>
                        <Field label="HSN Code" val={localData.hsnCode} onChange={v => setLocalData({...localData, hsnCode: v})} />
                        <Field label="Standard Rate" type="number" val={localData.standardRate} onChange={v => setLocalData({...localData, standardRate: parseFloat(v)})} />
                    </div>
                );
            case 'vendors':
            case 'clients':
                return (
                    <div className="space-y-4">
                        <Field label="Legal Entity Name" val={localData.name} onChange={v => setLocalData({...localData, name: v})} />
                        <div className="grid grid-cols-2 gap-4">
                            <Field label="Contact Person" val={localData.contactPerson} onChange={v => setLocalData({...localData, contactPerson: v})} />
                            <Field label="GSTIN" val={localData.gstin} onChange={v => setLocalData({...localData, gstin: v})} />
                            <Field label="Email" val={localData.email} onChange={v => setLocalData({...localData, email: v})} />
                            <Field label="Phone" val={localData.phone} onChange={v => setLocalData({...localData, phone: v})} />
                            {type === 'clients' && (
                              <div className="col-span-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Client Category</label>
                                <select value={localData.category || ''} onChange={e => setLocalData({...localData, category: e.target.value})} className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm font-bold text-slate-900">
                                    <option value="Government">Government</option>
                                    <option value="Private">Private</option>
                                    <option value="Institutional">Institutional</option>
                                </select>
                              </div>
                            )}
                        </div>
                    </div>
                );
            case 'coa':
                return (
                    <div className="grid grid-cols-2 gap-4">
                        <Field label="Account Code" val={localData.code} onChange={v => setLocalData({...localData, code: v})} />
                        <Field label="Account Name" val={localData.name} onChange={v => setLocalData({...localData, name: v})} />
                        <div className="col-span-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Account Group</label>
                            <select value={localData.group || ''} onChange={e => setLocalData({...localData, group: e.target.value})} className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm font-bold text-slate-900">
                                <option value="Assets">Assets</option>
                                <option value="Liabilities">Liabilities</option>
                                <option value="Income">Income</option>
                                <option value="Expenses">Expenses</option>
                            </select>
                        </div>
                    </div>
                );
            default:
                return <Field label="Name / Description" val={localData.name || localData.description} onChange={v => setLocalData({...localData, name: v})} />;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] text-slate-900">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="text-xl font-black uppercase tracking-tight">Synchronize {type}</h3>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-400"><X size={20} /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-8">
                    {renderFields()}
                </div>
                <div className="p-6 bg-slate-50 border-t flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2.5 text-xs font-black uppercase text-slate-500">Cancel</button>
                    <button onClick={() => onSave(localData)} className="px-8 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase shadow-lg shadow-indigo-100 flex items-center gap-2">
                        <Save size={14} /> Commit Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

const Field = ({ label, val, onChange, type = 'text' }: any) => (
    <div className="w-full">
        <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block tracking-widest">{label}</label>
        <input 
            type={type} 
            value={val || ''} 
            onChange={e => onChange(e.target.value)} 
            className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" 
        />
    </div>
);

const MasterTabButton = ({ active, onClick, icon: Icon, label }: any) => (
  <button
    onClick={onClick}
    className={`flex items-center px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all gap-3 ${
      active ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 scale-105' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
    }`}
  >
    <Icon size={16} />
    {label}
  </button>
);

const SubTabButton = ({ active, onClick, label }: any) => (
  <button
    onClick={onClick}
    className={`w-full text-left px-5 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
      active ? 'bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100' : 'text-slate-500 hover:bg-white hover:text-slate-800'
    }`}
  >
    {label}
  </button>
);
