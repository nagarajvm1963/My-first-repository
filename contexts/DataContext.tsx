
import React, { createContext, useContext, useState, ReactNode, useMemo, useEffect } from 'react';
import { 
  Project, Employee, AttendanceRecord, BOQItem, Client, Vendor, MBRecord, SORItem, ProjectStatus,
  LocationMaster, MaterialMaster, EquipmentMaster, BillAbstract, InventoryItem,
  WageCategory, FinancialAccount, AuditLog
} from '../types';
import { useAuth } from './AuthContext';

interface DataContextType {
  clients: Client[];
  vendors: Vendor[];
  locations: LocationMaster[];
  sorMaster: SORItem[];
  materialMaster: MaterialMaster[];
  equipment: EquipmentMaster[];
  accounts: FinancialAccount[];
  wageCategories: WageCategory[];
  
  projects: Project[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  mbRecords: MBRecord[];
  boqItems: BOQItem[];
  bills: BillAbstract[];
  inventory: InventoryItem[];
  auditLogs: AuditLog[];

  selectedProjectId: string | null;
  setSelectedProjectId: (id: string | null) => void;
  selectedProject: Project | null;

  saveEntity: (type: string, data: any) => void;
  deleteEntity: (type: string, id: string) => void;
  
  addProject: (p: Project) => void;
  updateProject: (id: string, data: Partial<Project>) => void;
  addMBRecord: (record: MBRecord) => void;
  deleteMBRecord: (id: string) => void;
  addBill: (bill: BillAbstract, recordIds: string[]) => void;
  markAttendance: (empId: string, projId: string, date: string, status: any, allocShift: string, attShift: string, entry: any, ot?: number) => void;
  
  addBOQItem: (item: BOQItem) => void;
  updateBOQItem: (id: string, data: Partial<BOQItem>) => void;
  deleteBOQItem: (id: string) => void;

  getProjectFinancials: (projectId: string) => any;
  exportToCSV: (data: any[], filename: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const activeUserId = user?.id || 'SYSTEM';
  const now = () => new Date().toISOString();

  const createAuditFields = () => ({
    createdAt: now(),
    updatedAt: now(),
    createdBy: activeUserId,
    updatedBy: activeUserId,
    isDeleted: false,
    version: 1
  });

  // --- MASTER STATES ---
  const [clients, setClients] = useState<Client[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [locations, setLocations] = useState<LocationMaster[]>([]);
  const [sorMaster, setSorMaster] = useState<SORItem[]>([]);
  const [materialMaster, setMaterialMaster] = useState<MaterialMaster[]>([]);
  const [equipment, setEquipment] = useState<EquipmentMaster[]>([]);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [wageCategories, setWageCategories] = useState<WageCategory[]>([]);

  // --- TRANSACTIONAL STATES ---
  const [projects, setProjects] = useState<Project[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [mbRecords, setMbRecords] = useState<MBRecord[]>([]);
  const [boqItems, setBoqItems] = useState<BOQItem[]>([]);
  const [bills, setBills] = useState<BillAbstract[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // --- INITIALIZATION WITH APEX INFRASTRUCTURE DATA ---
  useEffect(() => {
    const audit = createAuditFields();
    
    // 1. Clients
    setClients([
      { id: 'CL-001', name: 'Lumina Real Estate Dev', category: 'Private', contactPerson: 'Sarah Jenkins', email: 'sarah@lumina.com', phone: '9988776655', address: 'Bandra West, Mumbai', ...audit },
      { id: 'CL-002', name: 'City Municipal Transit Authority', category: 'Government', contactPerson: 'Dinesh Kumar', email: 'dinesh.k@mta.gov', phone: '022-24567890', address: 'Fort, Mumbai', ...audit }
    ]);

    // 2. Vendors
    setVendors([
      { id: 'VN-001', name: 'Tata Steel Ltd', category: 'Material', contactPerson: 'Vijay M.', email: 'orders@tatasteel.com', phone: '1800-200-1234', ...audit },
      { id: 'VN-002', name: 'UltraTech Cement', category: 'Material', contactPerson: 'Rohan Sharma', email: 'sales@ultratech.com', phone: '1800-11-2233', ...audit },
      { id: 'VN-003', name: 'Heavy Lift Crane Rentals', category: 'Equipment', contactPerson: 'Bob Builder', email: 'rentals@heavylift.com', phone: '9000888777', ...audit }
    ]);

    // 3. Locations
    setLocations([
      { id: 'LOC-001', name: 'Worli Sky Tower Site', city: 'Mumbai', state: 'Maharashtra', region: 'West', ...audit },
      { id: 'LOC-002', name: 'Pune Expressway Link', city: 'Pune', state: 'Maharashtra', region: 'West', ...audit }
    ]);

    // 4. Projects
    setProjects([
      { id: 'PRJ-101', name: 'Apex Sky Tower', clientId: 'CL-001', clientName: 'Lumina Real Estate', locationId: 'LOC-001', status: ProjectStatus.IN_PROGRESS, progress: 65, budget: 150000000, spent: 85000000, startDate: '2023-01-15', endDate: '2025-06-30', location: 'Worli, Mumbai', description: 'Luxury 50-storey residential complex featuring 120 units.', ...audit },
      { id: 'PRJ-102', name: 'Central Metro Bridge', clientId: 'CL-002', clientName: 'Transit Authority', locationId: 'LOC-002', status: ProjectStatus.IN_PROGRESS, progress: 25, budget: 450000000, spent: 110000000, startDate: '2024-03-01', endDate: '2026-12-31', location: 'Pune Link Road', description: 'Infrastructure project involving 3.2km of elevated metro track.', ...audit }
    ]);

    // 5. Employees & Wages
    const skilledWage = { id: 'WC-001', name: 'Skilled Mason', type: 'Workman', fixedPay: 850, variablePay: 150, esiPercent: 3.25, pfPercent: 12, ...audit } as WageCategory;
    setWageCategories([skilledWage]);
    
    setEmployees([
      { id: 'EMP-1001', name: 'Rajesh Patil', role: 'Site Foreman', department: 'Civil', type: 'Staff', wageCategoryId: 'WC-001', dailyWage: 1200, status: 'Active', avatar: 'https://i.pravatar.cc/150?u=rajesh', biometricId: 'BM-889', joiningDate: '2022-05-10', otEligible: true, otRateMultiplier: 1.5, dob: '1985-04-12', bloodGroup: 'O+', address: 'Kalyan, MH', ...audit },
      { id: 'EMP-1002', name: 'Amit Singh', role: 'Steel Fabricator', department: 'Mechanical', type: 'Workman', wageCategoryId: 'WC-001', dailyWage: 850, status: 'Active', avatar: 'https://i.pravatar.cc/150?u=amit', biometricId: 'BM-221', joiningDate: '2023-11-20', otEligible: true, otRateMultiplier: 1.5, dob: '1992-08-25', bloodGroup: 'B+', address: 'Thane, MH', ...audit }
    ]);

    // 6. SOR & Materials
    setSorMaster([
      { id: 'SOR-001', code: '04.01.01', description: 'RCC M25 Grade with Reinforcement', unit: 'Cum', rate: 7500, source: 'CPWD', category: 'Civil', rateAnalysis: { material: 4500, labor: 2000, machinery: 500, overhead: 300, profit: 200 }, ...audit },
      { id: 'SOR-002', code: '12.10.05', description: 'External Plastering 20mm Thick', unit: 'Sqm', rate: 450, source: 'CPWD', category: 'Civil', ...audit }
    ]);

    // 7. Inventory
    setInventory([
      { id: 'INV-001', materialId: 'MAT-001', name: 'Cement OPC 53', category: 'Civil', quantity: 1250, unit: 'Bags', unitPrice: 420, reorderPoint: 500, ...audit },
      { id: 'INV-002', materialId: 'MAT-002', name: 'TMT Steel 12mm', category: 'Steel', quantity: 15, unit: 'MT', unitPrice: 65000, reorderPoint: 5, ...audit }
    ]);

    // 8. Finance - Bills
    setBills([
      { id: 'BILL-001', projectId: 'PRJ-101', type: 'Client', periodFrom: '2024-01-01', periodTo: '2024-01-31', billDate: '2024-02-05', billNumber: 'RA-01', totalAmount: 12500000, deductions: 500000, netPayable: 12000000, status: 'Paid', items: [], ...audit },
      { id: 'BILL-002', projectId: 'PRJ-101', type: 'Vendor', vendorId: 'VN-001', periodFrom: '2024-02-01', periodTo: '2024-02-15', billDate: '2024-02-20', billNumber: 'TS-882', totalAmount: 2450000, deductions: 0, netPayable: 2450000, status: 'Draft', items: [], ...audit }
    ]);
  }, []);

  const saveEntity = (type: string, data: any) => {
    const isNew = !data.id;
    const setters: Record<string, Function> = {
      'Client': setClients, 'Vendor': setVendors, 'Location': setLocations, 
      'SOR': setSorMaster, 'Material': setMaterialMaster, 'Equipment': setEquipment,
      'Account': setAccounts, 'Wage': setWageCategories, 'Project': setProjects,
      'Employee': setEmployees
    };

    const enriched = isNew 
      ? { ...data, id: `${type.substring(0,3).toUpperCase()}-${Date.now()}`, ...createAuditFields() }
      : { ...data, updatedAt: now(), updatedBy: activeUserId, version: (data.version || 1) + 1 };

    if (setters[type]) {
      setters[type]((prev: any[]) => isNew ? [enriched, ...prev] : prev.map(e => e.id === data.id ? enriched : e));
    }
  };

  const deleteEntity = (type: string, id: string) => {
    const setters: Record<string, Function> = {
      'Client': setClients, 'Vendor': setVendors, 'Location': setLocations, 
      'SOR': setSorMaster, 'Material': setMaterialMaster, 'Equipment': setEquipment,
      'Account': setAccounts, 'Wage': setWageCategories, 'Project': setProjects,
      'Employee': setEmployees
    };
    if (setters[type]) {
      setters[type]((prev: any[]) => prev.filter(e => e.id !== id));
    }
  };

  const addProject = (p: Project) => saveEntity('Project', p);
  const updateProject = (id: string, data: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...data, updatedAt: now() } : p));
  };

  const addMBRecord = (record: MBRecord) => {
    setMbRecords(prev => [{ ...record, id: `MB-${Date.now()}`, ...createAuditFields() }, ...prev]);
  };

  const deleteMBRecord = (id: string) => {
    setMbRecords(prev => prev.filter(r => r.id !== id));
  };

  const addBill = (bill: BillAbstract, recordIds: string[]) => {
    const enrichedBill = { ...bill, id: `BILL-${Date.now()}`, ...createAuditFields() };
    setBills(prev => [enrichedBill, ...prev]);
    if (bill.type === 'Labor') {
      setAttendance(prev => prev.map(a => recordIds.includes(a.id) ? { ...a, billId: enrichedBill.id } : a));
    } else {
      setMbRecords(prev => prev.map(mb => recordIds.includes(mb.id) ? { ...mb, billId: enrichedBill.id } : mb));
    }
  };

  const markAttendance = (empId: string, projId: string, date: string, status: any, allocShift: string, attShift: string, entry: any, ot?: number) => {
    setAttendance(prev => {
      const existing = prev.find(a => a.employeeId === empId && a.date === date);
      if (existing?.billId) return prev;
      const record = { employeeId: empId, projectId: projId, date, status, attendedShift: attShift, entryType: entry, overtimeHours: ot };
      if (existing) {
        return prev.map(a => a.id === existing.id ? { ...a, ...record, updatedAt: now() } : a);
      } else {
        return [{ id: `ATT-${Date.now()}`, ...record, ...createAuditFields() } as AttendanceRecord, ...prev];
      }
    });
  };

  const addBOQItem = (item: BOQItem) => {
    setBoqItems(prev => [{ ...item, id: `BOQ-${Date.now()}`, ...createAuditFields() }, ...prev]);
  };

  const updateBOQItem = (id: string, data: Partial<BOQItem>) => {
    setBoqItems(prev => prev.map(i => i.id === id ? { ...i, ...data, updatedAt: now() } : i));
  };

  const deleteBOQItem = (id: string) => {
    setBoqItems(prev => prev.filter(i => i.id !== id));
  };

  const selectedProject = useMemo(() => projects.find(p => p.id === selectedProjectId) || null, [projects, selectedProjectId]);

  const getProjectFinancials = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return { totalActuals: 0, estimatedCost: 0, vendorPayments: 0, laborCost: 0, inventoryCost: 0 };
    return {
      totalActuals: project.spent,
      estimatedCost: project.budget,
      vendorPayments: project.spent * 0.55,
      laborCost: project.spent * 0.30,
      inventoryCost: project.spent * 0.15
    };
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (!data.length) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).map(v => typeof v === 'string' ? `"${v}"` : v).join(',')).join('\n');
    const blob = new Blob([headers + '\n' + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}_${Date.now()}.csv`;
    a.click();
  };

  return (
    <DataContext.Provider value={{ 
      clients, vendors, locations, sorMaster, materialMaster, equipment, accounts, wageCategories,
      projects, employees, attendance, mbRecords, boqItems, bills, inventory, auditLogs,
      selectedProjectId, setSelectedProjectId, selectedProject,
      saveEntity, deleteEntity, addProject, updateProject, addMBRecord, deleteMBRecord, addBill, markAttendance,
      addBOQItem, updateBOQItem, deleteBOQItem, getProjectFinancials, exportToCSV
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
};
