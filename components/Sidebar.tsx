
import React from 'react';
import { ModuleType } from '../types';
import { 
  LayoutDashboard, 
  Briefcase, 
  DollarSign, 
  Package, 
  Users, 
  FileBarChart, 
  X,
  Hexagon,
  Calculator,
  Receipt,
  Database
} from 'lucide-react';

interface SidebarProps {
  activeModule: ModuleType;
  setActiveModule: (module: ModuleType) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeModule, setActiveModule, isOpen, setIsOpen }) => {
  const menuItems = [
    { type: ModuleType.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { type: ModuleType.PROJECTS, label: 'Projects', icon: Briefcase },
    { type: ModuleType.ESTIMATION, label: 'Estimation & BOQ', icon: Calculator },
    { type: ModuleType.BILLING, label: 'Billing & Invoice', icon: Receipt },
    { type: ModuleType.PROCUREMENT, label: 'Procurement', icon: Package },
    { type: ModuleType.FINANCE, label: 'Financials', icon: DollarSign },
    { type: ModuleType.HR, label: 'HRM & Labor', icon: Users },
    { type: ModuleType.MASTER_DATA, label: 'Master Data', icon: Database },
    { type: ModuleType.REPORTS, label: 'Reports', icon: FileBarChart },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      <div 
        className={`fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      ></div>

      {/* Sidebar Container */}
      <aside 
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-slate-900 text-white transition-transform duration-300 ease-in-out transform lg:translate-x-0 lg:static lg:inset-auto ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between h-16 px-6 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-indigo-500 to-violet-500 p-1.5 rounded-lg shadow-lg shadow-indigo-500/20">
                <Hexagon className="h-5 w-5 text-white fill-indigo-500 stroke-2" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-100">NEXUS <span className="text-indigo-400">ERP</span></span>
          </div>
          <button 
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setIsOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        <div className="py-6 px-3">
          <div className="px-3 mb-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Modules
          </div>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.type;
              return (
                <button
                  key={item.type}
                  onClick={() => {
                    setActiveModule(item.type);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center px-4 py-3 text-sm font-medium transition-all duration-200 rounded-lg ${
                    isActive 
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-900/50' 
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-indigo-100' : 'text-slate-500'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="absolute bottom-0 w-full p-4 bg-slate-950 border-t border-slate-800">
            <div className="flex items-center gap-3">
                <img src="https://picsum.photos/id/1005/40/40" alt="Admin" className="h-10 w-10 rounded-full border-2 border-slate-700" />
                <div>
                    <p className="text-sm font-medium text-white">Alex Morgan</p>
                    <p className="text-xs text-slate-400">Project Admin</p>
                </div>
            </div>
        </div>
      </aside>
    </>
  );
};
