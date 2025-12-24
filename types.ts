
export enum ModuleType {
  DASHBOARD = 'DASHBOARD',
  PROJECTS = 'PROJECTS',
  ESTIMATION = 'ESTIMATION',
  BILLING = 'BILLING',
  FINANCE = 'FINANCE',
  PROCUREMENT = 'PROCUREMENT',
  HR = 'HR',
  REPORTS = 'REPORTS',
  MASTER_DATA = 'MASTER_DATA'
}

export enum ProjectStatus {
  PLANNING = 'Planning',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  ON_HOLD = 'On Hold'
}

// --- DATABASE CORE STRUCTURES ---

export interface AuditFields {
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  isDeleted?: boolean;
  version?: number;
}

export interface BaseEntity extends AuditFields {
  id: string;
}

// --- SHARED DOMAIN TYPES ---

export type ShiftType = 'A' | 'B' | 'C' | 'G';

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export interface Risk extends BaseEntity {
  title: string;
  severity: 'Low' | 'Medium' | 'High';
}

export interface Milestone extends BaseEntity {
  title: string;
  date: string;
  status: 'Pending' | 'Completed';
}

export interface User extends BaseEntity {
  name: string;
  email: string;
  role: 'ADMIN' | 'USER';
  avatar: string;
}

// --- ENTERPRISE MASTER DATA (MDM) ---

export interface Client extends BaseEntity {
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  gstin?: string;
  category: 'Government' | 'Private' | 'Institutional';
}

export interface Vendor extends BaseEntity {
  name: string;
  category: 'Material' | 'Labor' | 'Equipment' | 'Subcontractor';
  contactPerson: string;
  email: string;
  phone: string;
  gstin?: string;
  pan?: string;
  bankDetails?: string;
}

export interface LocationMaster extends BaseEntity {
  name: string;
  city: string;
  state: string;
  region: 'North' | 'South' | 'East' | 'West' | 'Central';
  siteManagerId?: string;
}

export interface MaterialMaster extends BaseEntity {
  name: string;
  unit: string;
  category: 'Civil' | 'MEP' | 'Finishing' | 'General';
  hsnCode?: string;
  itemCode?: string;
  standardRate: number;
  consumptionNorm?: number; // Standard consumption per unit of WBS
}

export interface EquipmentMaster extends BaseEntity {
  name: string;
  type: 'Machinery' | 'Tool' | 'Vehicle';
  ownership: 'Company' | 'Hired';
  modelNo?: string;
  dailyHireRate: number;
  fuelType?: 'Diesel' | 'Electric' | 'Petrol';
  registrationNo?: string;
}

export interface SORItem extends BaseEntity {
  code: string;
  description: string;
  unit: string;
  rate: number;
  source: 'CPWD' | 'PWD' | 'INTERNAL';
  category: 'Civil' | 'PHE' | 'Electrical' | 'HVAC' | 'Fire';
  rateAnalysis?: RateAnalysis;
}

export interface RateAnalysis {
  material: number;
  labor: number;
  machinery: number;
  overhead: number;
  profit: number;
}

export interface FinancialAccount extends BaseEntity {
  code: string;
  name: string;
  group: 'Assets' | 'Liabilities' | 'Income' | 'Expenses';
  balance: number;
  parentAccountId?: string;
}

export interface WageCategory extends BaseEntity {
  name: string;
  type: 'Staff' | 'Workman';
  fixedPay: number;
  variablePay: number;
  esiPercent: number;
  pfPercent: number;
}

// --- PROJECT & WORKFLOW ---

export interface Task extends BaseEntity {
  projectId: string;
  title: string;
  startDate: string;
  endDate: string;
  progress: number;
  status: 'Pending' | 'In Progress' | 'Completed';
}

export interface Project extends BaseEntity {
  name: string;
  clientId: string;
  clientName: string;
  locationId: string;
  status: ProjectStatus;
  progress: number;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  location: string;
  description?: string;
  tasks?: Task[];
  risks?: Risk[];
  milestones?: Milestone[];
}

// --- TRANSACTIONAL LEDGERS ---

export interface MBRecord extends BaseEntity {
  projectId: string;
  vendorId?: string;
  itemId: string;
  description: string;
  unit: string;
  quantity: number;
  length: number;
  breadth: number;
  depth: number;
  nos: number;
  date: string;
  type: 'Vendor' | 'Client' | 'JMR';
  billId?: string; // Linked for non-duplication
}

export interface AttendanceRecord extends BaseEntity {
  employeeId: string;
  projectId: string;
  date: string;
  status: 'Present' | 'Absent' | 'On Leave';
  entryType: 'Manual' | 'Biometric';
  overtimeHours?: number;
  billId?: string; // Linked for non-duplication
  allocatedShift?: string;
  attendedShift: string;
}

export interface BillAbstract extends BaseEntity {
  projectId: string;
  vendorId?: string;
  type: 'Labor' | 'Vendor' | 'Client';
  periodFrom: string;
  periodTo: string;
  billDate: string;
  billNumber: string;
  totalAmount: number;
  deductions: number;
  netPayable: number;
  status: 'Draft' | 'Certified' | 'Paid';
  items: {
    description: string;
    qty: number;
    prevQty?: number;
    currQty?: number;
    totalQty?: number;
    rate: number;
    amount: number;
  }[];
}

export interface BOQItem extends BaseEntity {
  projectId: string;
  type: string;
  description: string;
  unit: string;
  quantity: number;
  rate: number;
  rateAnalysis?: RateAnalysis;
}

export interface InventoryItem extends BaseEntity {
  materialId: string; // Linked to MaterialMaster
  name: string;
  category: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  reorderPoint: number;
  projectId?: string;
}

export interface Employee extends BaseEntity {
  name: string;
  role: string;
  type: 'Staff' | 'Workman';
  wageCategoryId: string;
  department: string;
  dailyWage: number;
  status: 'Active' | 'On Leave';
  avatar: string;
  biometricId: string;
  joiningDate: string;
  otEligible: boolean;
  otRateMultiplier: number;
  idProofNumber?: string;
  dob: string;
  bloodGroup: string;
  address: string;
}

export interface AuditLog {
  id: string;
  entityId: string;
  entityType: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'SYNC';
  timestamp: string;
  userId: string;
  details: string;
}
