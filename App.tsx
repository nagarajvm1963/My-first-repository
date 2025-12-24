import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { ProjectsModule } from './components/ProjectsModule';
import { FinanceModule } from './components/FinanceModule';
import { ProcurementModule } from './components/ProcurementModule';
import { HRModule } from './components/HRModule';
import { EstimationModule } from './components/EstimationModule';
import { BillingModule } from './components/BillingModule';
import { MasterDataModule } from './components/MasterDataModule';
import { Login } from './components/Login';
import { ModuleType } from './types';
import { MessageSquare } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';

const MainApp: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleType>(ModuleType.DASHBOARD);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Login />;
  }

  const renderContent = () => {
    switch (activeModule) {
      case ModuleType.DASHBOARD:
        return <Dashboard />;
      case ModuleType.PROJECTS:
        return <ProjectsModule />;
      case ModuleType.ESTIMATION:
        return <EstimationModule />;
      case ModuleType.BILLING:
        return <BillingModule />;
      case ModuleType.FINANCE:
        return <FinanceModule />;
      case ModuleType.PROCUREMENT:
        return <ProcurementModule />;
      case ModuleType.HR:
        return <HRModule />;
      case ModuleType.MASTER_DATA:
        return <MasterDataModule />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-sans">
      {/* Sidebar */}
      <Sidebar 
        activeModule={activeModule} 
        setActiveModule={setActiveModule} 
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
        <Header 
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
          title={activeModule.charAt(0) + activeModule.slice(1).toLowerCase().replace('_', ' ')} 
          onNavigate={setActiveModule}
        />
        
        <main className="w-full px-4 sm:px-6 lg:px-8 py-8 max-w-9xl mx-auto">
          {renderContent()}
        </main>

        {/* AI Assistant Floating Action Button */}
        <div className="fixed bottom-6 right-6 z-50">
          <button 
            onClick={() => setShowAIChat(!showAIChat)}
            className="flex items-center justify-center w-14 h-14 bg-indigo-600 rounded-full shadow-lg hover:bg-indigo-700 hover:shadow-indigo-500/30 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <MessageSquare className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* AI Chat Window Mockup */}
        {showAIChat && (
          <div className="fixed bottom-24 right-6 w-96 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 flex flex-col overflow-hidden animate-fade-in-up">
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <h3 className="text-white font-semibold">Nexus AI Assistant</h3>
              </div>
              <button onClick={() => setShowAIChat(false)} className="text-white hover:text-indigo-200">
                &times;
              </button>
            </div>
            <div className="h-80 p-4 overflow-y-auto bg-slate-50 space-y-4">
              <div className="flex items-start">
                <div className="bg-white border border-slate-200 shadow-sm rounded-br-2xl rounded-tr-2xl rounded-bl-2xl p-3 text-sm text-slate-700 max-w-[85%]">
                  Hello! I can help you analyze project costs, draft material requests, or summarize recent safety reports. How can I assist you today?
                </div>
              </div>
            </div>
            <div className="p-3 border-t border-slate-100 bg-white">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Ask Nexus AI..." 
                  className="w-full pl-4 pr-10 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm bg-slate-50"
                />
                <button className="absolute right-2 top-2 p-1.5 bg-indigo-600 rounded-lg text-white hover:bg-indigo-700 transition-colors">
                   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                    <path d="M3.105 2.289a.75.75 0 00-.826.95l1.414 4.925A1.5 1.5 0 004.832 9.25h6.168a.5.5 0 010 1H4.832a1.5 1.5 0 00-1.14.81L2.279 16.76a.75.75 0 00.95.826l14.85-6.6a.75.75 0 000-1.372l-14.85-6.6z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <DataProvider>
        <MainApp />
      </DataProvider>
    </AuthProvider>
  );
};

export default App;