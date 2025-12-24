
import React, { useState, useRef, useEffect } from 'react';
import { Menu, Bell, Search, LogOut, Briefcase, Users, Truck, X, ChevronDown, Building2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { Project, Client, Vendor, ModuleType } from '../types';

interface HeaderProps {
  toggleSidebar: () => void;
  title: string;
  onNavigate?: (module: ModuleType) => void;
}

export const Header: React.FC<HeaderProps> = ({ toggleSidebar, title, onNavigate }) => {
  const { user, logout } = useAuth();
  const { projects, clients, vendors, selectedProjectId, setSelectedProjectId } = useData();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  // Handle Search Input
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    setShowResults(query.trim().length > 0);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setShowResults(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm h-16">
      <div className="px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex items-center justify-between h-full">
          
          <div className="flex items-center gap-4">
            <button onClick={toggleSidebar} className="text-slate-500 hover:text-slate-600 lg:hidden focus:outline-none">
              <Menu size={24} />
            </button>
            <div className="hidden lg:flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-800">{title}</h1>
            </div>
          </div>

          <div className="flex-1 max-w-2xl px-8 hidden md:flex items-center gap-4">
             {/* Global Project Switcher */}
             <div className="relative group">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg hover:border-indigo-400 transition-all cursor-pointer">
                    <Building2 size={16} className="text-indigo-600" />
                    <select 
                        value={selectedProjectId || ''} 
                        onChange={(e) => setSelectedProjectId(e.target.value || null)}
                        className="bg-transparent text-sm font-bold text-slate-700 focus:outline-none appearance-none pr-6 min-w-[140px]"
                    >
                        <option value="">All Projects</option>
                        {projects.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                    <ChevronDown size={14} className="absolute right-2 text-slate-400 pointer-events-none" />
                </div>
             </div>

             {/* Search Bar */}
             <div className="relative flex-1" ref={searchRef}>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={handleSearch}
                  placeholder="Search global masters..." 
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
             </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex flex-col items-end mr-2">
               <span className="text-sm font-bold text-slate-800 leading-tight">{user?.name}</span>
               <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider">{user?.role}</span>
            </div>

            <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 border border-white"></span>
            </button>
            <button 
              onClick={logout}
              className="p-2 text-slate-400 hover:text-red-600 transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
