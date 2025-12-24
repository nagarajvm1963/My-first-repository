
import React, { useState } from 'react';
import { Project, ProjectStatus, Priority, Milestone, Client, Risk, Task, LocationMaster } from '../types';
import { 
    Calendar, Briefcase, X, Plus, ArrowLeft, 
    AlertTriangle, Flag, BarChart2, Clock, MapPin, Download, Save, Trash2, Printer, CheckCircle2
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { DataTable } from './common/DataTable';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

// --- Zod Schema for Project ---
const projectSchema = z.object({
  name: z.string().min(3, "Project name must be at least 3 characters"),
  clientId: z.string().optional(),
  newClientName: z.string().optional(),
  locationId: z.string().min(1, "Location is required"),
  budget: z.number().min(1, "Budget must be greater than 0"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "Target end date is required"),
  status: z.nativeEnum(ProjectStatus),
});

type ProjectFormData = z.infer<typeof projectSchema>;

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(amount);
};

const getStatusBadge = (status: ProjectStatus) => {
  switch (status) {
    case ProjectStatus.COMPLETED:
      return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">Completed</span>;
    case ProjectStatus.IN_PROGRESS:
      return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700 border border-blue-200">In Progress</span>;
    case ProjectStatus.PLANNING:
      return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-violet-100 text-violet-700 border border-violet-200">Planning</span>;
    case ProjectStatus.ON_HOLD:
      return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-700 border border-amber-200">On Hold</span>;
  }
};

// --- GanttChartView Implementation ---
const GanttChartView: React.FC<{ project: Project; onAddTask: (task: Task) => void }> = ({ project }) => {
  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 animate-fade-in">
        <h3 className="text-xl font-black text-slate-800 mb-6 uppercase tracking-tight">Project Schedule & Tasks</h3>
        <div className="space-y-4">
            {/* Fix: Access tasks safely if they exist */}
            {(project.tasks || []).length > 0 ? (
                (project.tasks || []).map((task, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 gap-4">
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${task.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}`}>
                                <CheckCircle2 size={20} />
                            </div>
                            <div>
                                <p className="text-sm font-black text-slate-800">{task.title}</p>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{task.startDate} — {task.endDate}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="text-right">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Progress</p>
                                <div className="w-32 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                    <div className="h-full bg-indigo-600 transition-all duration-700 ease-in-out" style={{ width: `${task.progress}%` }}></div>
                                </div>
                            </div>
                            <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-full ${
                                task.status === 'Completed' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
                            }`}>
                                {task.status}
                            </span>
                        </div>
                    </div>
                ))
            ) : (
                <div className="py-20 text-center">
                    <Clock size={48} className="mx-auto text-slate-200 mb-4" />
                    <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">No tasks defined for this project schedule.</p>
                </div>
            )}
        </div>
    </div>
  );
};

export const ProjectsModule: React.FC = () => {
  // Fix: Removed 'addClient' and 'addLocation', added 'saveEntity'
  const { projects, addProject, clients, saveEntity, exportToCSV, locations } = useData();
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isNewClientMode, setIsNewClientMode] = useState(false);
  const [isNewLocationMode, setIsNewLocationMode] = useState(false);
  
  // Local state for new location form
  const [newLocData, setNewLocData] = useState({ name: '', city: '', state: '' });

  const { register, handleSubmit, reset, setError, clearErrors, setValue, formState: { errors } } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
        budget: 0,
        status: ProjectStatus.PLANNING
    }
  });

  const onFormSubmit = (data: ProjectFormData) => {
    if (isNewClientMode) {
        if (!data.newClientName || data.newClientName.trim() === '') {
            setError('newClientName', { type: 'manual', message: 'Client Name is required' });
            return;
        }
    } else {
        if (!data.clientId) {
            setError('clientId', { type: 'manual', message: 'Please select a client' });
            return;
        }
    }

    const now = new Date().toISOString();
    const userId = user?.id || 'SYSTEM';
    let finalClientId = data.clientId;
    let finalClientName = 'Unknown Client';

    if (isNewClientMode && data.newClientName) {
        // Fix: Added required 'category' property
        const newClient: Client = {
            id: `CL-${Date.now()}`,
            name: data.newClientName,
            contactPerson: 'N/A',
            email: '',
            phone: '',
            address: '',
            category: 'Private',
            createdAt: now,
            updatedAt: now,
            createdBy: userId,
            updatedBy: userId
        };
        // Fix: Use saveEntity instead of addClient
        saveEntity('Client', newClient);
        finalClientId = newClient.id;
        finalClientName = newClient.name;
    } else if (data.clientId) {
        const client = clients.find(c => c.id === data.clientId);
        if (client) {
            finalClientId = client.id;
            finalClientName = client.name;
        }
    }

    if (!finalClientId) return;

    const locationObj = locations.find(l => l.id === data.locationId);
    const finalLocationName = locationObj ? `${locationObj.name}, ${locationObj.city}` : 'Unknown Location';

    const newProject: Project = {
      id: `PRJ-${Math.floor(Math.random() * 1000)}`,
      name: data.name,
      clientId: finalClientId,
      clientName: finalClientName,
      locationId: data.locationId,
      status: data.status,
      progress: 0,
      budget: data.budget,
      spent: 0,
      startDate: data.startDate,
      endDate: data.endDate,
      location: finalLocationName,
      tasks: [],
      risks: [],
      milestones: [],
      createdAt: now,
      updatedAt: now,
      createdBy: userId,
      updatedBy: userId
    };

    addProject(newProject);
    setIsModalOpen(false);
    reset();
  };

  const handleCreateLocation = () => {
    if (!newLocData.name || !newLocData.city) return;
    const userId = user?.id || 'SYSTEM';
    const newLoc: LocationMaster = {
        id: `LOC-${Date.now()}`,
        name: newLocData.name,
        city: newLocData.city,
        state: newLocData.state,
        region: 'Central',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: userId,
        updatedBy: userId
    };
    // Fix: Use saveEntity instead of addLocation
    saveEntity('Location', newLoc);
    setIsNewLocationMode(false);
    setNewLocData({ name: '', city: '', state: '' });
    // Auto-select the newly created location
    setValue('locationId', newLoc.id);
  };

  if (selectedProject) {
      return <ProjectDetailView project={selectedProject} onBack={() => setSelectedProject(null)} />;
  }

  const columns = [
    {
      header: 'Project Details',
      accessor: (project: Project) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 mr-4">
            <Briefcase size={20} />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-800">{project.name}</div>
            <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <Calendar size={12} /> Target: {project.endDate}
            </div>
          </div>
        </div>
      ),
      sortable: true,
      sortValue: (project: Project) => project.name,
      className: 'w-1/3'
    },
    {
      header: 'Client',
      accessor: (project: Project) => (
         <div>
            <div className="text-sm font-medium text-slate-700">{project.clientName}</div>
            <div className="text-xs text-slate-400">ID: {project.id}</div>
        </div>
      ),
      sortable: true,
      sortValue: (project: Project) => project.clientName
    },
    {
      header: 'Status',
      accessor: (project: Project) => getStatusBadge(project.status),
      sortable: true,
      sortValue: (project: Project) => project.status
    },
    {
      header: 'Completion',
      accessor: (project: Project) => (
        <div className="w-full max-w-xs">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-600 font-medium">{project.progress}% Complete</span>
          </div>
          <div className="overflow-hidden h-2.5 text-xs flex rounded-full bg-slate-100 border border-slate-200 shadow-inner">
            <div 
              style={{ width: `${project.progress}%` }} 
              className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-1000 ease-in-out relative ${
                project.progress === 100 ? 'bg-emerald-500' : 'bg-indigo-500'
              } ${project.progress > 0 && project.progress < 100 ? 'after:absolute after:inset-0 after:bg-white/20 after:animate-pulse' : ''}`}
            ></div>
          </div>
        </div>
      ),
      sortable: true,
      sortValue: (project: Project) => project.progress
    },
    {
      header: 'Financials',
      accessor: (project: Project) => (
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-800">{formatCurrency(project.spent)}</span>
          <span className="text-xs text-slate-500">of {formatCurrency(project.budget)} Budget</span>
        </div>
      ),
      sortable: true,
      sortValue: (project: Project) => project.spent
    }
  ];

  return (
    <div className="space-y-6">
      <DataTable<Project>
        title="Projects Portfolio"
        data={projects}
        columns={columns as any}
        searchKeys={['name', 'clientName', 'id']}
        rowClick={setSelectedProject}
        actions={
          <div className="flex gap-2">
             <button 
                onClick={() => exportToCSV(projects, 'nexus_projects')}
                className="bg-white text-slate-600 border border-slate-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center gap-2"
            >
                <Download size={16} /> Export List
            </button>
            {user?.role === 'ADMIN' && (
                <button 
                onClick={() => { setIsModalOpen(true); setIsNewClientMode(false); reset(); }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm shadow-indigo-200 flex items-center gap-2"
                >
                <Plus size={16} /> New Project
                </button>
            )}
          </div>
        }
      />

      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in-up">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800">Create New Project</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit(onFormSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Project Name</label>
                <input 
                  type="text" 
                  {...register("name")}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-900"
                  placeholder="e.g. Skyline Tower"
                />
                {errors.name && <span className="text-xs text-red-500 font-bold">{errors.name.message}</span>}
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                    <label className="block text-sm font-bold text-slate-700">Client Name</label>
                    <button 
                        type="button"
                        onClick={() => {
                            setIsNewClientMode(!isNewClientMode);
                            clearErrors(["clientId", "newClientName"]);
                        }}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-bold"
                    >
                        {isNewClientMode ? "Select Existing Client" : "+ Create New Client"}
                    </button>
                </div>
                
                {isNewClientMode ? (
                    <input 
                        type="text" 
                        {...register("newClientName")}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-900 font-bold"
                        placeholder="Enter new client name"
                    />
                ) : (
                    <select 
                      {...register("clientId")}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 font-bold"
                    >
                        <option value="">Select a Client</option>
                        {clients.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                )}
                
                {isNewClientMode && errors.newClientName && <span className="text-xs text-red-500 font-bold">{errors.newClientName.message}</span>}
                {!isNewClientMode && errors.clientId && <span className="text-xs text-red-500 font-bold">{errors.clientId.message}</span>}
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-bold text-slate-800">Project Location</label>
                    <button 
                        type="button"
                        onClick={() => setIsNewLocationMode(!isNewLocationMode)}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-bold"
                    >
                        {isNewLocationMode ? "Select Existing" : "+ New Location"}
                    </button>
                </div>
                
                {!isNewLocationMode ? (
                    <select 
                        {...register("locationId")}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 font-bold"
                    >
                        <option value="">Select a Location</option>
                        {locations.map(l => (
                            <option key={l.id} value={l.id}>{l.name} ({l.city})</option>
                        ))}
                    </select>
                ) : (
                    <div className="space-y-2 animate-fade-in-down">
                        <input 
                            type="text" 
                            placeholder="Site/Area Name" 
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-bold"
                            value={newLocData.name}
                            onChange={e => setNewLocData({...newLocData, name: e.target.value})}
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <input 
                                type="text" 
                                placeholder="City" 
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-bold"
                                value={newLocData.city}
                                onChange={e => setNewLocData({...newLocData, city: e.target.value})}
                            />
                            <button 
                                type="button"
                                onClick={handleCreateLocation}
                                className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-xs font-bold"
                            >
                                Add Location
                            </button>
                        </div>
                    </div>
                )}
                {errors.locationId && <span className="text-xs text-red-500 font-bold">{errors.locationId.message}</span>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Budget (INR)</label>
                  <input 
                    type="number" 
                    {...register("budget", { valueAsNumber: true })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 font-bold"
                  />
                  {errors.budget && <span className="text-xs text-red-500 font-bold">{errors.budget.message}</span>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Status</label>
                  <select 
                    {...register("status")}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 font-bold"
                  >
                    {Object.values(ProjectStatus).map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Start Date</label>
                  <input 
                    type="date" 
                    {...register("startDate")}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 font-bold"
                  />
                  {errors.startDate && <span className="text-xs text-red-500 font-bold">{errors.startDate.message}</span>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Target End Date</label>
                  <input 
                    type="date" 
                    {...register("endDate")}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 font-bold"
                  />
                  {errors.endDate && <span className="text-xs text-red-500 font-bold">{errors.endDate.message}</span>}
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-bold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold shadow-lg"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const ProjectDetailView: React.FC<{ project: Project; onBack: () => void }> = ({ project, onBack }) => {
    const { updateProject, getProjectFinancials } = useData();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'risks' | 'milestones' | 'financials'>('overview');
    
    // Financials
    const financials = getProjectFinancials(project.id);
    const variance = project.budget - financials.totalActuals;

    // Grand Total Ceiling Rounding to Upper 10
    const roundedGrandTotal = Math.ceil(project.budget / 10) * 10;

    const isAdmin = user?.role === 'ADMIN';

    // Status / Edit State
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        status: project.status,
        progress: project.progress,
        budget: project.budget
    });

    const handleSaveEdit = () => {
        updateProject(project.id, editForm);
        setIsEditing(false);
    };

    const renderContent = () => {
        switch(activeTab) {
            case 'financials':
                return (
                    <div className="space-y-6 animate-fade-in">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                                <h3 className="font-bold text-slate-800 mb-4 uppercase tracking-widest text-xs">Financial Overview</h3>
                                <div className="space-y-6">
                                    <div className="bg-slate-900 p-6 rounded-2xl text-white">
                                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Grand Project Budget (Ceiling-10)</p>
                                        <h4 className="text-3xl font-black mt-1">₹ {roundedGrandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h4>
                                        <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase italic">* Planned: ₹ {project.budget.toFixed(2)}</p>
                                    </div>
                                    <div className="space-y-4">
                                         <FinancialBar label="Actual Spending" amount={financials.totalActuals} max={project.budget} color="bg-rose-500" />
                                         <FinancialBar label="Contractor/Vendor Payouts" amount={financials.vendorPayments} max={project.budget} color="bg-orange-500" />
                                         <FinancialBar label="Manpower/Labor Ledger" amount={financials.laborCost} max={project.budget} color="bg-blue-500" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-center">
                                <div className="text-center">
                                    <PieChart width={300} height={300}>
                                        <Pie
                                            data={[
                                                { name: 'Labor', value: financials.laborCost },
                                                { name: 'Materials', value: financials.vendorPayments + financials.inventoryCost },
                                                { name: 'Remaining', value: Math.max(0, variance) }
                                            ]}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            <Cell fill="#3b82f6" />
                                            <Cell fill="#f97316" />
                                            <Cell fill="#10b981" />
                                        </Pie>
                                        <RechartsTooltip formatter={(value: number) => formatCurrency(value)} />
                                        <Legend />
                                    </PieChart>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'tasks':
                return <GanttChartView project={project} onAddTask={(t) => updateProject(project.id, { tasks: [...(project.tasks || []), t] })} />;
            default: // Overview
                return (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                                <h3 className="font-bold text-slate-800 mb-2">Project Brief</h3>
                                <p className="text-slate-600 text-sm leading-relaxed">{project.description || 'No description provided.'}</p>
                                <div className="mt-4 grid grid-cols-2 gap-4">
                                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        <span className="text-[10px] font-black text-slate-400 uppercase block tracking-widest">Site Location</span>
                                        <span className="text-sm font-bold text-slate-800 flex items-center gap-1 mt-1"><MapPin size={14} className="text-indigo-600"/> {project.location || 'N/A'}</span>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        <span className="text-[10px] font-black text-slate-400 uppercase block tracking-widest">Contract Period</span>
                                        <span className="text-sm font-bold text-slate-800 flex items-center gap-1 mt-1"><Clock size={14} className="text-indigo-600"/> {project.startDate} to {project.endDate}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div className="flex items-center gap-4">
                        <button onClick={onBack} className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors">
                            <ArrowLeft size={20} />
                        </button>
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 tracking-tight">{project.name}</h2>
                            <div className="flex items-center gap-3 text-sm font-medium text-slate-500 mt-1 uppercase text-[10px] tracking-widest">
                                <span className="flex items-center gap-1 text-indigo-600"><Briefcase size={12}/> {project.clientName}</span>
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-200"></span>
                                <span className="flex items-center gap-1"><MapPin size={12}/> {project.location}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {isEditing ? (
                            <div className="flex gap-2">
                                <button onClick={() => setIsEditing(false)} className="px-3 py-1.5 text-slate-600 font-bold text-xs uppercase">Cancel</button>
                                <button onClick={handleSaveEdit} className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold uppercase shadow-lg shadow-emerald-100">Save Changes</button>
                            </div>
                        ) : (
                             <>
                                {getStatusBadge(project.status)}
                                {isAdmin && (
                                    <button onClick={() => setIsEditing(true)} className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-xs font-bold uppercase shadow-lg shadow-indigo-100 tracking-widest transition-all hover:bg-indigo-700">
                                        Edit Ledger
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>

                <div className="border-b border-slate-100">
                    <nav className="-mb-px flex space-x-8 overflow-x-auto no-scrollbar">
                        {['overview', 'tasks', 'risks', 'milestones', 'financials'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={`whitespace-nowrap py-4 px-1 border-b-2 font-black text-[10px] uppercase tracking-[0.2em] transition-all ${
                                    activeTab === tab
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {renderContent()}
        </div>
    );
};

const FinancialBar = ({ label, amount, max, color }: { label: string, amount: number, max: number, color: string }) => {
    const percentage = Math.min((amount / max) * 100, 100);
    return (
        <div>
            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-1.5">
                <span className="text-slate-500">{label}</span>
                <span className="text-slate-900">₹ {amount.toFixed(2)}</span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200 shadow-inner">
                <div style={{ width: `${percentage}%` }} className={`h-full ${color} transition-all duration-1000 ease-out relative ${percentage > 0 && percentage < 100 ? 'after:absolute after:inset-0 after:bg-white/10 after:animate-pulse' : ''}`}></div>
            </div>
        </div>
    );
};
