
import React, { useState, useEffect } from 'react';
import { UserCheck, XCircle, Clock, ChevronDown, Building2, Plus, Users, Search, Save, X, Fingerprint, RefreshCw, BadgeInfo, Phone, HeartPulse, MapPin } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { Employee, ShiftType } from '../types';

export const HRModule: React.FC = () => {
  // Fix: Removed 'addEmployee' and 'updateEmployee', added 'saveEntity'
  const { employees, markAttendance, attendance, projects, selectedProjectId, wageCategories, saveEntity } = useData();
  const { user } = useAuth();
  const [activeProjectId, setActiveProjectId] = useState(selectedProjectId || (projects[0]?.id || ''));
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAddWorker, setShowAddWorker] = useState(false);
  const [showBiodata, setShowBiodata] = useState<Employee | null>(null);
  const [entryMode, setEntryMode] = useState<'Manual' | 'Biometric'>('Manual');

  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    if (selectedProjectId) setActiveProjectId(selectedProjectId);
  }, [selectedProjectId]);

  const dailyAttendance = attendance.filter(a => a.date === selectedDate && a.projectId === activeProjectId);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Advanced HRMS & Compliance</h2>
          <p className="text-slate-500 text-sm font-medium italic">Full worker biodata, biometric tracking & overtime ledger.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => setEntryMode(prev => prev === 'Manual' ? 'Biometric' : 'Manual')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase flex items-center gap-2 transition-all ${entryMode === 'Biometric' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-500 border border-slate-200'}`}
          >
            {entryMode === 'Biometric' ? <Fingerprint size={16} /> : <Users size={16} />}
            {entryMode} Sync
          </button>
          
          <div className="relative group">
            <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 rounded-xl shadow-sm">
                <Building2 size={16} className="text-indigo-600" />
                <select 
                  value={activeProjectId}
                  onChange={(e) => setActiveProjectId(e.target.value)}
                  className="appearance-none bg-transparent text-xs font-black text-slate-900 focus:outline-none pr-6"
                >
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={14} />
            </div>
          </div>
          
          <div className="relative">
             <input 
                type="date" 
                value={selectedDate} 
                onChange={e => setSelectedDate(e.target.value)} 
                max={isAdmin ? undefined : new Date().toISOString().split('T')[0]}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-black bg-white shadow-sm text-slate-900"
              />
              {isAdmin && <span className="absolute -top-4 left-0 text-[8px] font-black text-amber-600 uppercase">Admin Bypass Mode</span>}
          </div>
          
          <button 
            onClick={() => setShowAddWorker(true)}
            className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
         <div className="lg:col-span-3 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                 <thead className="bg-slate-50">
                    <tr>
                       <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Worker / ID</th>
                       <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Attendance</th>
                       <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Shift / OT</th>
                       <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Daily Rate</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100 bg-white">
                    {employees.map(emp => {
                      const record = dailyAttendance.find(a => a.employeeId === emp.id);
                      return (
                        <tr key={emp.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-6 py-4">
                             <div className="flex items-center gap-3 cursor-pointer" onClick={() => setShowBiodata(emp)}>
                                <img src={emp.avatar} className="w-12 h-12 rounded-xl border-2 border-slate-100 object-cover" alt="" />
                                <div>
                                   <p className="text-sm font-black text-slate-800">{emp.name}</p>
                                   <div className="flex items-center gap-1.5 mt-0.5">
                                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${emp.type === 'Staff' ? 'bg-indigo-50 text-indigo-600' : 'bg-orange-50 text-orange-600'}`}>{emp.type}</span>
                                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">ID: {emp.biometricId}</span>
                                   </div>
                                </div>
                             </div>
                          </td>
                          <td className="px-6 py-4">
                             <div className="flex justify-center gap-3">
                                <AttendanceButton 
                                  active={record?.status === 'Present'} 
                                  onClick={() => markAttendance(emp.id, activeProjectId, selectedDate, 'Present', record?.allocatedShift || 'G', record?.attendedShift || 'G', entryMode, record?.overtimeHours)}
                                  icon={UserCheck} activeBg="bg-emerald-500 text-white shadow-emerald-200" baseBg="bg-slate-50 text-slate-400"
                                />
                                <AttendanceButton 
                                  active={record?.status === 'Absent'} 
                                  onClick={() => markAttendance(emp.id, activeProjectId, selectedDate, 'Absent', record?.allocatedShift || 'G', record?.attendedShift || 'G', entryMode, record?.overtimeHours)}
                                  icon={XCircle} activeBg="bg-rose-500 text-white shadow-rose-200" baseBg="bg-slate-50 text-slate-400"
                                />
                             </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col items-center gap-2">
                                <div className="flex items-center gap-2">
                                    <ShiftSelector value={record?.attendedShift || 'G'} onChange={(s) => markAttendance(emp.id, activeProjectId, selectedDate, record?.status || 'Present', record?.allocatedShift || 'G', s as ShiftType, entryMode, record?.overtimeHours)} />
                                    {emp.otEligible && (
                                        <input 
                                            type="number" 
                                            placeholder="OT" 
                                            value={record?.overtimeHours || 0}
                                            onChange={(e) => markAttendance(emp.id, activeProjectId, selectedDate, record?.status || 'Present', record?.allocatedShift || 'G', record?.attendedShift || 'G', entryMode, parseFloat(e.target.value) || 0)}
                                            className="w-12 p-1.5 text-xs font-black text-center bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-700"
                                        />
                                    )}
                                </div>
                                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Logged: {record?.entryType || 'N/A'}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                             <p className="text-sm font-black text-slate-900 font-mono">₹ {emp.dailyWage.toFixed(2)}</p>
                             {record?.overtimeHours ? (
                                 <p className="text-[9px] font-bold text-emerald-600 uppercase">+ OT: ₹ {(record.overtimeHours * (emp.dailyWage / 8) * emp.otRateMultiplier).toFixed(2)}</p>
                             ) : <p className="text-[9px] text-slate-400 font-bold uppercase">Standard Shift</p>}
                          </td>
                        </tr>
                      )
                    })}
                 </tbody>
              </table>
            </div>
         </div>
         <div className="space-y-6">
            <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl shadow-slate-200">
               <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">Roll Call Insight</h4>
               <div className="space-y-4">
                  <StatRow label="Active Muster" value={employees.length} dark />
                  <StatRow label="Present Today" value={dailyAttendance.filter(a => a.status === 'Present').length} color="text-emerald-400" dark />
                  <StatRow label="Absence / Leave" value={employees.length - dailyAttendance.filter(a => a.status === 'Present').length} color="text-rose-400" dark />
               </div>
               
               <div className="mt-8 pt-8 border-t border-white/10">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">OT Summary (Hrs)</p>
                  <div className="text-3xl font-black text-white">
                      {dailyAttendance.reduce((s, a) => s + (a.overtimeHours || 0), 0).toFixed(1)} <span className="text-sm text-slate-400">Total Hours</span>
                  </div>
               </div>

               <button className="w-full mt-8 py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-900/50 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                  <RefreshCw size={14} /> Finalize Today's Ledger
               </button>
            </div>
         </div>
      </div>

      {showAddWorker && (
        <AddWorkerModal 
            wageCategories={wageCategories} 
            onClose={() => setShowAddWorker(false)} 
            // Fix: Use saveEntity instead of addEmployee
            onAdd={(emp) => { saveEntity('Employee', emp); setShowAddWorker(false); }} 
        />
      )}
      {showBiodata && (
          <BiodataModal worker={showBiodata} onClose={() => setShowBiodata(null)} />
      )}
    </div>
  );
};

const BiodataModal = ({ worker, onClose }: { worker: Employee, onClose: () => void }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-fade-in">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden text-slate-900">
            <div className="p-10 flex flex-col md:flex-row gap-8">
                <div className="flex-shrink-0">
                    <img src={worker.avatar} className="w-32 h-32 rounded-3xl border-4 border-slate-50 shadow-xl object-cover" />
                    <div className="mt-4 bg-indigo-50 p-3 rounded-2xl border border-indigo-100 text-center">
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Biometric ID</p>
                        <p className="text-lg font-black text-indigo-700">{worker.biometricId}</p>
                    </div>
                </div>
                <div className="flex-1 space-y-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-2xl font-black">{worker.name}</h3>
                            <p className="text-sm font-bold text-indigo-600 uppercase tracking-widest">{worker.role} • {worker.department}</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400"><X size={20}/></button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                        <BiodataItem label="DOB" val={worker.dob} />
                        <BiodataItem label="Blood Group" val={worker.bloodGroup} />
                        <BiodataItem label="Joined" val={worker.joiningDate} />
                        <BiodataItem label="OT Rate" val={`${worker.otRateMultiplier}x`} />
                        <div className="col-span-2">
                            <BiodataItem label="Contact Address" val={worker.address} />
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-slate-50 p-6 flex justify-between items-center border-t border-slate-100">
                <div className="flex gap-4">
                    <span className="text-[10px] font-black text-emerald-600 border border-emerald-100 bg-emerald-50 px-3 py-1.5 rounded-xl uppercase tracking-widest">PF Registered</span>
                    <span className="text-[10px] font-black text-indigo-600 border border-indigo-100 bg-indigo-50 px-3 py-1.5 rounded-xl uppercase tracking-widest">ESI Active</span>
                </div>
                <button className="text-[10px] font-black uppercase text-indigo-600 underline">Edit Profile</button>
            </div>
        </div>
    </div>
);

const BiodataItem = ({ label, val }: any) => (
    <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
        <p className="font-bold text-slate-800">{val}</p>
    </div>
);

const AddWorkerModal = ({ wageCategories, onClose, onAdd }: any) => {
    const [formData, setFormData] = useState({
        name: '', role: '', department: 'Civil', type: 'Workman', wageCategoryId: wageCategories[0]?.id || '',
        dob: '', bloodGroup: 'O+', address: '', phone: '', biometricId: '', joiningDate: new Date().toISOString().split('T')[0],
        otEligible: true, otRateMultiplier: 1.5, idProofNumber: ''
    });

    const selectedWC = wageCategories.find((c: any) => c.id === formData.wageCategoryId);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col h-[90vh] text-slate-900">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="text-xl font-black">Manpower Compliance Entry</h3>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-400"><X size={20} /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                    <section className="space-y-5">
                        <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] border-b pb-2">1. Personal Biodata</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Worker Name" value={formData.name} onChange={v => setFormData({...formData, name: v})} />
                            <Input label="Biometric ID" value={formData.biometricId} onChange={v => setFormData({...formData, biometricId: v})} />
                            <Input label="Date of Birth" type="date" value={formData.dob} onChange={v => setFormData({...formData, dob: v})} />
                            <Input label="ID Proof (Aadhar/Pan)" value={formData.idProofNumber} onChange={v => setFormData({...formData, idProofNumber: v})} />
                        </div>
                        <Input label="Current Address" value={formData.address} onChange={v => setFormData({...formData, address: v})} />
                    </section>
                    <section className="space-y-5">
                        <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] border-b pb-2">2. Deployment Details</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Designation" value={formData.role} onChange={v => setFormData({...formData, role: v})} />
                            <Input label="Department" value={formData.department} onChange={v => setFormData({...formData, department: v})} />
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Wage Master Linking</label>
                                <select value={formData.wageCategoryId} onChange={e => setFormData({...formData, wageCategoryId: e.target.value})} className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm font-bold text-slate-900">
                                    {wageCategories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="flex items-center gap-3 h-full pt-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={formData.otEligible} onChange={e => setFormData({...formData, otEligible: e.target.checked})} className="w-4 h-4 rounded border-slate-300 text-indigo-600" />
                                    <span className="text-xs font-black uppercase">OT Eligible</span>
                                </label>
                            </div>
                        </div>
                    </section>
                </div>
                <div className="p-6 bg-slate-50 border-t flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2.5 text-xs font-black uppercase text-slate-500">Discard</button>
                    <button 
                        onClick={() => onAdd({
                            id: `EMP-${Date.now()}`,
                            ...formData,
                            dailyWage: selectedWC?.fixedPay || 0,
                            status: 'Active',
                            avatar: `https://i.pravatar.cc/150?u=${Date.now()}`,
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString()
                        })}
                        className="px-8 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase shadow-lg shadow-indigo-100 tracking-[0.1em]"
                    >Onboard Worker</button>
                </div>
            </div>
        </div>
    );
};

const Input = ({ label, value, onChange, type = 'text' }: any) => (
    <div>
        <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">{label}</label>
        <input type={type} value={value} onChange={e => onChange(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm font-bold text-slate-900" />
    </div>
);

const ShiftSelector = ({ value, onChange }: any) => (
    <select 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="text-[10px] font-black bg-slate-100 border-transparent rounded-lg p-1.5 focus:bg-white focus:ring-1 focus:ring-indigo-500 text-slate-600"
    >
        <option value="A">A</option>
        <option value="B">B</option>
        <option value="C">C</option>
        <option value="G">G</option>
    </select>
);

const StatRow = ({ label, value, color = 'text-slate-800', dark = false }: any) => (
  <div className="flex justify-between items-center text-xs font-bold">
    <span className={dark ? "text-slate-400" : "text-slate-500"}>{label}</span>
    <span className={color}>{value}</span>
  </div>
);

const AttendanceButton = ({ active, onClick, icon: Icon, activeBg, baseBg }: any) => (
  <button 
    onClick={onClick}
    className={`p-2.5 rounded-xl border transition-all ${
      active ? `${activeBg} border-transparent shadow-lg scale-110` : `${baseBg} border-slate-100 hover:border-slate-300`
    }`}
  >
    <Icon size={18} />
  </button>
);
