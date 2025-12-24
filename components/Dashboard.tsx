
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Legend, Cell, AreaChart, Area, PieChart, Pie
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, Users, Briefcase, DollarSign, Activity, Target, Clock, Zap, TrendingUp } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { ProjectStatus } from '../types';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

const formatINR = (value: number) => {
    if(value >= 10000000) return `₹${(value/10000000).toFixed(2)}Cr`;
    if(value >= 100000) return `₹${(value/100000).toFixed(2)}L`;
    return `₹${value.toLocaleString('en-IN')}`;
};

export const Dashboard: React.FC = () => {
  const { projects, employees, bills, selectedProject } = useData();

  if (selectedProject) {
    return <ProjectSpecificDashboard project={selectedProject} />;
  }

  const totalRevenue = bills
    .filter(inv => inv.status === 'Paid')
    .reduce((acc, curr) => acc + curr.totalAmount, 0);

  const activeProjectsCount = projects.filter(p => p.status === ProjectStatus.IN_PROGRESS).length;

  const projectStatusData = [
    { name: 'In Progress', value: projects.filter(p => p.status === ProjectStatus.IN_PROGRESS).length },
    { name: 'Planning', value: projects.filter(p => p.status === ProjectStatus.PLANNING).length },
    { name: 'On Hold', value: projects.filter(p => p.status === ProjectStatus.ON_HOLD).length },
    { name: 'Completed', value: projects.filter(p => p.status === ProjectStatus.COMPLETED).length },
  ].filter(item => item.value > 0);

  const financialTrend = [
    { name: 'Jan', revenue: 4500000 },
    { name: 'Feb', revenue: 5200000 },
    { name: 'Mar', revenue: 4800000 },
    { name: 'Apr', revenue: 6100000 },
    { name: 'May', revenue: totalRevenue / 12 } // Derived from current data
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
            <h2 className="text-2xl font-black text-slate-800">Apex Infrastructure Solutions</h2>
            <p className="text-slate-500 text-sm font-medium">Group Portfolio Monitoring • {projects.length} Registered Sites</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-black uppercase tracking-wider">
            <TrendingUp size={16} /> Market Performance: Stable
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Portfolio Revenue" value={formatINR(totalRevenue)} trend="+14.2%" trendUp icon={DollarSign} color="bg-indigo-600 text-white" />
        <StatCard title="Active Workfronts" value={activeProjectsCount} trend="Mumbai & Pune" trendUp icon={Briefcase} color="bg-white text-indigo-600 border-indigo-100 border" />
        <StatCard title="Total Manpower" value={employees.length} trend="Muster Strength" trendUp icon={Users} color="bg-white text-indigo-600 border-indigo-100 border" />
        <StatCard title="Safe Man-Hours" value="48.5K" trend="LTI Free" trendUp icon={Zap} color="bg-emerald-50 text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
            <div className="flex justify-between items-center mb-8">
                <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">Revenue Realization (YTD)</h3>
                <div className="flex gap-4 text-[10px] font-black uppercase text-slate-400">
                    <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-indigo-600"></div> Certified</span>
                    <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-indigo-200"></div> Projected</span>
                </div>
            </div>
            <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={financialTrend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(v) => `₹${v/100000}L`} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} 
                      formatter={(v: number) => [formatINR(v), "Revenue"]}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="url(#colorRev)" strokeWidth={4} />
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                  </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
          <h3 className="text-lg font-bold text-slate-800 mb-8 uppercase tracking-tight">Workload Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={projectStatusData} cx="50%" cy="50%" innerRadius={70} outerRadius={95} paddingAngle={8} dataKey="value">
                  {projectStatusData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-6">
             {projectStatusData.map((item, idx) => (
               <div key={idx} className="flex justify-between items-center text-xs">
                 <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-md" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                    <span className="text-slate-500 font-bold uppercase tracking-wider">{item.name}</span>
                 </div>
                 <span className="font-black text-slate-800 bg-slate-50 px-2 py-1 rounded-lg">{item.value} Projects</span>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const ProjectSpecificDashboard = ({ project }: { project: any }) => {
    const { getProjectFinancials } = useData();
    const financials = getProjectFinancials(project.id);
    
    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 p-10 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
                <div className="absolute right-0 top-0 p-4 opacity-5">
                    <Target size={260} />
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
                        <Activity size={16} /> Site Intelligence Command
                    </div>
                    <h2 className="text-5xl font-black tracking-tight">{project.name}</h2>
                    <p className="mt-4 text-slate-400 max-w-xl text-lg font-medium leading-relaxed">{project.description}</p>
                </div>
                <div className="mt-8 sm:mt-0 flex gap-6 relative z-10">
                    <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 text-center min-w-[140px] shadow-inner">
                        <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1">Execution</p>
                        <p className="text-4xl font-black">{project.progress}%</p>
                    </div>
                    <div className="bg-indigo-600 p-6 rounded-3xl text-center min-w-[140px] shadow-xl shadow-indigo-900/40">
                        <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-2">Health</p>
                        <p className="text-sm font-black bg-indigo-500 px-3 py-1 rounded-full inline-block uppercase tracking-wider">{project.status}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Budget Utilization" value={formatINR(project.spent)} trend={`of ${formatINR(project.budget)}`} trendUp={project.spent < project.budget} icon={DollarSign} color="bg-white text-slate-800 border-slate-200 border" />
                <StatCard title="Contract Deadline" value={project.endDate} trend="On Track" trendUp icon={Clock} color="bg-white text-slate-800 border-slate-200 border" />
                <StatCard title="Assigned Assets" value="38 Units" trend="Live Deployment" trendUp icon={Zap} color="bg-white text-slate-800 border-slate-200 border" />
            </div>

            <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-10">
                <h3 className="text-xl font-black text-slate-800 mb-10 uppercase tracking-tight">Financial Allocation Breakdown</h3>
                <div className="space-y-8">
                    <BudgetBar label="Civil Works & Structure" spent={financials.vendorPayments} budget={project.budget * 0.6} color="bg-indigo-600" />
                    <BudgetBar label="Direct Manpower Costs" spent={financials.laborCost} budget={project.budget * 0.2} color="bg-emerald-600" />
                    <BudgetBar label="Site Inventory & Consumables" spent={financials.inventoryCost} budget={project.budget * 0.15} color="bg-amber-600" />
                </div>
            </div>
        </div>
    );
};

const BudgetBar = ({ label, spent, budget, color }: any) => {
    const percent = Math.min((spent / budget) * 100, 100);
    return (
        <div className="group">
            <div className="flex justify-between items-end mb-3">
                <div>
                    <span className="text-sm font-black text-slate-800 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{label}</span>
                    <p className="text-xs text-slate-400 font-bold mt-1">Spend to date: {formatINR(spent)}</p>
                </div>
                <div className="text-right">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Allocated</span>
                    <span className="text-xs font-black text-slate-600">{formatINR(budget)}</span>
                </div>
            </div>
            <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden shadow-inner">
                <div className={`h-full ${color} rounded-full transition-all duration-1000 ease-out relative`} style={{ width: `${percent}%` }}>
                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, trend, trendUp, icon: Icon, color }: any) => (
  <div className={`bg-white rounded-2xl p-6 shadow-sm flex items-start justify-between hover:shadow-xl transition-all duration-500 hover:-translate-y-1 ${color.includes('border') ? color : ''}`}>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{title}</p>
      <h4 className="text-2xl font-black text-slate-800 mt-3 tracking-tight">{value}</h4>
      <div className={`flex items-center mt-3 text-[9px] font-black uppercase tracking-widest ${trendUp ? 'text-emerald-600' : 'text-rose-600'}`}>
        {trendUp ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
        {trend}
      </div>
    </div>
    <div className={`p-4 rounded-2xl ${color.includes('bg-white') ? 'bg-indigo-50 text-indigo-600' : color} shadow-inner`}>
      <Icon size={24} />
    </div>
  </div>
);
