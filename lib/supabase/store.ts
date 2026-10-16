import {
  RepairJob,
  Customer,
  Technician,
  InventoryItem,
  AuditLog,
  BlockchainRecord,
  Payment,
  RepairStatus,
} from '../types/database';
import {
  INITIAL_REPAIRS,
  INITIAL_CUSTOMERS,
  INITIAL_TECHNICIANS,
  INITIAL_INVENTORY,
  INITIAL_AUDIT_LOGS,
  INITIAL_BLOCKCHAIN_RECORDS,
} from '../seed/demo-data';
import { BlockchainService, SoulBoundTokenNFT } from '../blockchain/blockchainService';
import { PostHogAnalytics } from '../analytics/posthog';

const STORAGE_KEY_REPAIRS = 'fonezone_repairs_v1';
const STORAGE_KEY_CUSTOMERS = 'fonezone_customers_v1';
const STORAGE_KEY_TECHNICIANS = 'fonezone_technicians_v1';
const STORAGE_KEY_INVENTORY = 'fonezone_inventory_v1';
const STORAGE_KEY_SBT_CERTIFICATES = 'fonezone_sbt_certificates_v1';
const STORAGE_KEY_LOGS = 'fonezone_audit_logs_v1';
const STORAGE_KEY_BLOCKCHAIN = 'fonezone_blockchain_v1';

type Listener = () => void;

class FoneZoneStore {
  private repairs: RepairJob[] = [];
  private customers: Customer[] = [];
  private technicians: Technician[] = [];
  private inventory: InventoryItem[] = [];
  private auditLogs: AuditLog[] = [];
  private blockchainRecords: BlockchainRecord[] = [];
  private listeners: Set<Listener> = new Set();
  private broadcastChannel: BroadcastChannel | null = null;

  constructor() {
    this.initStore();
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.broadcastChannel = new BroadcastChannel('fonezone_realtime_sync');
      this.broadcastChannel.onmessage = () => {
        this.loadFromStorage();
        this.notifyListeners();
      };
    }
  }

  private initStore() {
    if (typeof window === 'undefined') {
      this.repairs = INITIAL_REPAIRS;
      this.customers = INITIAL_CUSTOMERS;
      this.technicians = INITIAL_TECHNICIANS;
      this.inventory = INITIAL_INVENTORY;
      this.auditLogs = INITIAL_AUDIT_LOGS;
      this.blockchainRecords = INITIAL_BLOCKCHAIN_RECORDS;
      return;
    }

    const savedRepairs = localStorage.getItem(STORAGE_KEY_REPAIRS);
    const savedCustomers = localStorage.getItem(STORAGE_KEY_CUSTOMERS);
    const savedTechnicians = localStorage.getItem(STORAGE_KEY_TECHNICIANS);
    const savedInventory = localStorage.getItem(STORAGE_KEY_INVENTORY);
    const savedLogs = localStorage.getItem(STORAGE_KEY_LOGS);
    const savedBlockchain = localStorage.getItem(STORAGE_KEY_BLOCKCHAIN);

    this.repairs = savedRepairs ? JSON.parse(savedRepairs) : INITIAL_REPAIRS;
    this.customers = savedCustomers ? JSON.parse(savedCustomers) : INITIAL_CUSTOMERS;
    this.technicians = savedTechnicians ? JSON.parse(savedTechnicians) : INITIAL_TECHNICIANS;
    this.inventory = savedInventory ? JSON.parse(savedInventory) : INITIAL_INVENTORY;
    this.auditLogs = savedLogs ? JSON.parse(savedLogs) : INITIAL_AUDIT_LOGS;
    this.blockchainRecords = savedBlockchain ? JSON.parse(savedBlockchain) : INITIAL_BLOCKCHAIN_RECORDS;

    if (!savedRepairs) this.saveToStorage();
  }

  private loadFromStorage() {
    if (typeof window === 'undefined') return;
    const savedRepairs = localStorage.getItem(STORAGE_KEY_REPAIRS);
    if (savedRepairs) this.repairs = JSON.parse(savedRepairs);
    const savedBlockchain = localStorage.getItem(STORAGE_KEY_BLOCKCHAIN);
    if (savedBlockchain) this.blockchainRecords = JSON.parse(savedBlockchain);
    const savedLogs = localStorage.getItem(STORAGE_KEY_LOGS);
    if (savedLogs) this.auditLogs = JSON.parse(savedLogs);
  }

  private saveToStorage() {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY_REPAIRS, JSON.stringify(this.repairs));
    localStorage.setItem(STORAGE_KEY_CUSTOMERS, JSON.stringify(this.customers));
    localStorage.setItem(STORAGE_KEY_TECHNICIANS, JSON.stringify(this.technicians));
    localStorage.setItem(STORAGE_KEY_INVENTORY, JSON.stringify(this.inventory));
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(this.auditLogs));
    localStorage.setItem(STORAGE_KEY_BLOCKCHAIN, JSON.stringify(this.blockchainRecords));

    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage({ type: 'STORE_UPDATED', timestamp: Date.now() });
    }
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l());
  }

  // --- QUERY METHODS ---

  public getRepairs(): RepairJob[] {
    return [...this.repairs];
  }

  public getRepairById(ticketIdOrUuid: string): RepairJob | undefined {
    return this.repairs.find(
      (r) =>
        r.id === ticketIdOrUuid ||
        r.repair_id.toLowerCase() === ticketIdOrUuid.toLowerCase()
    );
  }

  public searchRepairsByCustomerOrTicket(query: string): RepairJob[] {
    const q = query.trim().toLowerCase();
    if (!q) return this.repairs;
    return this.repairs.filter((r) => {
      const ticketMatch = r.repair_id.toLowerCase().includes(q);
      const nameMatch = r.customer?.full_name.toLowerCase().includes(q);
      const mobileMatch = r.customer?.mobile_number.includes(q);
      const imeiMatch = r.device?.imei.includes(q);
      const modelMatch = r.device?.model.toLowerCase().includes(q);
      return ticketMatch || nameMatch || mobileMatch || imeiMatch || modelMatch;
    });
  }

  public getCustomers(): Customer[] {
    return [...this.customers];
  }

  public getTechnicians(): Technician[] {
    return [...this.technicians];
  }

  public getAdminCredentials(): { email: string; password: string } {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('fonezone_admin_creds');
      if (saved) return JSON.parse(saved);
    }
    return { email: 'admin@fonezone.com', password: 'admin123' };
  }

  public updateAdminCredentials(email: string, password?: string) {
    if (typeof window !== 'undefined') {
      const current = this.getAdminCredentials();
      const updated = {
        email: email || current.email,
        password: password || current.password,
      };
      localStorage.setItem('fonezone_admin_creds', JSON.stringify(updated));
    }
    this.auditLogs.unshift({
      id: `log-${Date.now()}`,
      actor_id: 'admin',
      actor_name: 'Master Admin',
      actor_role: 'MASTER_ADMIN',
      action: 'UPDATE_ADMIN_CREDENTIALS',
      entity_type: 'SYSTEM',
      entity_id: 'ADMIN_AUTH',
      new_value: { email },
      created_at: new Date().toISOString(),
    });
    this.saveToStorage();
    this.notifyListeners();
  }

  public updateRepairCharges(
    repairId: string,
    partsCost: number,
    laborCost: number,
    warrantyPeriod?: string,
    repairNotes?: string,
    lockPrice = true,
    partQuality?: 'ORIGINAL' | 'AFTER_MARKET_COPY'
  ) {
    const repair = this.getRepairById(repairId);
    if (!repair) return;

    const nowStr = new Date().toISOString();
    repair.parts_cost = partsCost;
    repair.labor_cost = laborCost;
    repair.total_cost = partsCost + laborCost;
    if (warrantyPeriod) repair.warranty_period = warrantyPeriod;
    if (repairNotes !== undefined) repair.repair_notes = repairNotes;
    if (partQuality) repair.part_quality_preference = partQuality;
    if (lockPrice) repair.price_locked = true;
    
    // Clear pending request if admin or tech explicitly updates charges
    repair.price_change_requested = false;
    repair.price_change_request_reason = undefined;
    repair.updated_at = nowStr;

    // Audit log
    this.auditLogs.unshift({
      id: `log-${Date.now()}`,
      actor_id: 'admin',
      actor_name: 'Store System',
      actor_role: 'MASTER_ADMIN',
      action: 'UPDATE_CHARGES',
      entity_type: 'REPAIR',
      entity_id: repair.repair_id,
      new_value: { parts_cost: partsCost, labor_cost: laborCost, total_cost: repair.total_cost, price_locked: repair.price_locked },
      created_at: nowStr,
    });

    this.saveToStorage();
    this.notifyListeners();
  }

  public requestPriceRevision(
    repairId: string,
    reason: string,
    proposedParts?: number,
    proposedLabor?: number
  ) {
    const repair = this.getRepairById(repairId);
    if (!repair) return;

    const nowStr = new Date().toISOString();
    repair.price_change_requested = true;
    repair.price_change_request_reason = reason;
    repair.price_change_request_date = nowStr;
    if (proposedParts !== undefined) repair.proposed_parts_cost = proposedParts;
    if (proposedLabor !== undefined) repair.proposed_labor_cost = proposedLabor;
    repair.updated_at = nowStr;

    this.auditLogs.unshift({
      id: `log-${Date.now()}`,
      actor_id: 'tech',
      actor_name: repair.technician?.full_name || 'Technician',
      actor_role: 'TECHNICIAN',
      action: 'REQUEST_PRICE_REVISION',
      entity_type: 'REPAIR',
      entity_id: repair.repair_id,
      new_value: { reason, proposedParts, proposedLabor },
      created_at: nowStr,
    });

    this.saveToStorage();
    this.notifyListeners();
  }

  public approvePriceRevision(repairId: string) {
    const repair = this.getRepairById(repairId);
    if (!repair) return;

    const nowStr = new Date().toISOString();
    if (repair.proposed_parts_cost !== undefined) repair.parts_cost = repair.proposed_parts_cost;
    if (repair.proposed_labor_cost !== undefined) repair.labor_cost = repair.proposed_labor_cost;
    repair.total_cost = repair.parts_cost + repair.labor_cost;

    repair.price_locked = false; // Unlock so technician can edit if needed
    repair.price_change_requested = false;
    repair.price_change_request_reason = undefined;
    repair.proposed_parts_cost = undefined;
    repair.proposed_labor_cost = undefined;
    repair.updated_at = nowStr;

    this.auditLogs.unshift({
      id: `log-${Date.now()}`,
      actor_id: 'admin',
      actor_name: 'Master Admin',
      actor_role: 'MASTER_ADMIN',
      action: 'APPROVE_PRICE_REVISION',
      entity_type: 'REPAIR',
      entity_id: repair.repair_id,
      new_value: { unlocked: true, new_total: repair.total_cost },
      created_at: nowStr,
    });

    this.saveToStorage();
    this.notifyListeners();
  }

  public rejectPriceRevision(repairId: string) {
    const repair = this.getRepairById(repairId);
    if (!repair) return;

    const nowStr = new Date().toISOString();
    repair.price_change_requested = false;
    repair.price_change_request_reason = undefined;
    repair.proposed_parts_cost = undefined;
    repair.proposed_labor_cost = undefined;
    repair.updated_at = nowStr;

    this.saveToStorage();
    this.notifyListeners();
  }

  public togglePriceLock(repairId: string, locked: boolean) {
    const repair = this.getRepairById(repairId);
    if (!repair) return;

    repair.price_locked = locked;
    repair.updated_at = new Date().toISOString();

    this.saveToStorage();
    this.notifyListeners();
  }

  public updatePartQuality(repairId: string, quality: 'ORIGINAL' | 'AFTER_MARKET_COPY') {
    const repair = this.getRepairById(repairId);
    if (!repair) return;

    repair.part_quality_preference = quality;
    repair.warranty_period = quality === 'ORIGINAL' ? '90 Days Warranty' : '30 Days Warranty';
    repair.updated_at = new Date().toISOString();

    this.saveToStorage();
    this.notifyListeners();
  }

  public createTechnician(data: {
    full_name: string;
    email: string;
    password?: string;
    phone: string;
    specialization: string;
  }): Technician {
    const nowStr = new Date().toISOString();
    const newTech: Technician = {
      id: `tech-${Date.now()}`,
      full_name: data.full_name,
      email: data.email,
      password: data.password || 'tech123',
      phone: data.phone,
      specialization: data.specialization,
      status: 'AVAILABLE',
      account_status: 'ENABLED',
      active_repairs_count: 0,
      service_revenue: 0,
      total_generated: 0,
      created_at: nowStr,
    };
    this.technicians.unshift(newTech);
    this.saveToStorage();
    this.notifyListeners();
    return newTech;
  }

  public updateTechnician(id: string, data: Partial<Technician>) {
    const idx = this.technicians.findIndex((t) => t.id === id);
    if (idx !== -1) {
      this.technicians[idx] = { ...this.technicians[idx], ...data };
      this.saveToStorage();
      this.notifyListeners();
    }
  }

  public toggleTechnicianAccountStatus(id: string) {
    const tech = this.technicians.find((t) => t.id === id);
    if (tech) {
      tech.account_status = tech.account_status === 'ENABLED' ? 'DISABLED' : 'ENABLED';
      this.saveToStorage();
      this.notifyListeners();
    }
  }

  public deleteTechnician(id: string) {
    this.technicians = this.technicians.filter((t) => t.id !== id);
    this.saveToStorage();
    this.notifyListeners();
  }

  public logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('fonezone_session');
    }
    this.notifyListeners();
  }

  public getInventory(): InventoryItem[] {
    return [...this.inventory];
  }

  public getAuditLogs(): AuditLog[] {
    return [...this.auditLogs];
  }

  public getBlockchainRecords(): BlockchainRecord[] {
    return [...this.blockchainRecords];
  }

  // --- MUTATION METHODS WITH AUDIT & BLOCKCHAIN ANCHORING ---

  public createRepairRequest(data: {
    customerName: string;
    mobileNumber: string;
    email?: string;
    brand: string;
    model: string;
    imei: string;
    problemCategory: 'HARDWARE' | 'SOFTWARE';
    partQualityPreference?: 'ORIGINAL' | 'AFTER_MARKET_COPY';
    selectedHardwareComponent?: string;
    estimatedPartPrice?: number;
    problemDescription: string;
  }): RepairJob {
    // Generate unique Ticket ID: FZ-2026-XXXXXX
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const repairIdStr = `FZ-2026-${randomCode}`;
    const nowStr = new Date().toISOString();

    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      full_name: data.customerName,
      mobile_number: data.mobileNumber,
      email: data.email,
      created_at: nowStr,
    };

    const newDevice = {
      id: `dev-${Date.now()}`,
      customer_id: newCustomer.id,
      brand: data.brand,
      model: data.model,
      imei: data.imei,
      created_at: nowStr,
    };

    const initialPartsCost = data.estimatedPartPrice || 0;

    const newRepair: RepairJob = {
      id: `rep-${Date.now()}`,
      repair_id: repairIdStr,
      customer_id: newCustomer.id,
      device_id: newDevice.id,
      current_status: 'RECEIVED',
      priority: 'NORMAL',
      problem_category: data.problemCategory,
      part_quality_preference: data.partQualityPreference,
      selected_hardware_component: data.selectedHardwareComponent,
      estimated_part_price: data.estimatedPartPrice,
      problem_description: data.problemDescription,
      labor_cost: 0,
      parts_cost: initialPartsCost,
      discount: 0,
      tax: 0,
      total_cost: initialPartsCost,
      payment_status: 'PENDING',
      warranty_period: data.partQualityPreference === 'ORIGINAL' ? '90 Days Warranty' : '30 Days Warranty',
      created_at: nowStr,
      updated_at: nowStr,
      customer: newCustomer,
      device: newDevice,
      status_history: [
        {
          id: `hist-${Date.now()}`,
          repair_id: repairIdStr,
          new_status: 'RECEIVED',
          changed_by: 'Customer / Public Portal',
          notes: 'Service Request Created',
          created_at: nowStr,
        },
      ],
    };

    this.customers.unshift(newCustomer);
    this.repairs.unshift(newRepair);

    // Audit log
    const audit: AuditLog = {
      id: `log-${Date.now()}`,
      actor_id: 'customer',
      actor_name: data.customerName,
      actor_role: 'CUSTOMER',
      action: 'CREATE_REPAIR',
      entity_type: 'REPAIR',
      entity_id: repairIdStr,
      new_value: { brand: data.brand, model: data.model, issue: data.problemDescription },
      created_at: nowStr,
    };
    this.auditLogs.unshift(audit);

    // Blockchain Anchor
    const hash = BlockchainService.createEventHash(repairIdStr, 'REPAIR_CREATED', nowStr, {
      customer: data.customerName,
      device: `${data.brand} ${data.model}`,
      issue: data.problemDescription,
    });
    const anchor = BlockchainService.anchorEvent(repairIdStr, 'REPAIR_CREATED', nowStr, hash);
    this.blockchainRecords.unshift({
      id: `bc-${Date.now()}`,
      ...anchor,
      created_at: nowStr,
    });

    this.saveToStorage();
    this.notifyListeners();

    PostHogAnalytics.track('repair_created', {
      repair_id: repairIdStr,
      brand: data.brand,
      model: data.model,
      category: data.problemCategory,
    });

    return newRepair;
  }

  public updateRepairStatus(
    repairId: string,
    newStatus: RepairStatus,
    changedBy: string,
    notes?: string
  ) {
    const idx = this.repairs.findIndex((r) => r.id === repairId || r.repair_id === repairId);
    if (idx === -1) return;

    const repair = this.repairs[idx];
    const prevStatus = repair.current_status;
    const nowStr = new Date().toISOString();

    repair.current_status = newStatus;
    repair.updated_at = nowStr;

    if (!repair.status_history) repair.status_history = [];
    repair.status_history.unshift({
      id: `hist-${Date.now()}`,
      repair_id: repair.repair_id,
      previous_status: prevStatus,
      new_status: newStatus,
      changed_by: changedBy,
      notes: notes || `Status changed from ${prevStatus} to ${newStatus}`,
      created_at: nowStr,
    });

    // Audit log
    this.auditLogs.unshift({
      id: `log-${Date.now()}`,
      actor_id: changedBy.toLowerCase().replace(/\s+/g, '_'),
      actor_name: changedBy,
      actor_role: 'MASTER_ADMIN',
      action: 'STATUS_CHANGE',
      entity_type: 'REPAIR',
      entity_id: repair.repair_id,
      previous_value: { status: prevStatus },
      new_value: { status: newStatus, notes },
      created_at: nowStr,
    });

    // Blockchain record for status update
    const hash = BlockchainService.createEventHash(repair.repair_id, 'STATUS_CHANGE', nowStr, {
      previous_status: prevStatus,
      new_status: newStatus,
      changed_by: changedBy,
    });
    const anchor = BlockchainService.anchorEvent(repair.repair_id, 'STATUS_CHANGE', nowStr, hash);
    this.blockchainRecords.unshift({
      id: `bc-${Date.now()}`,
      ...anchor,
      created_at: nowStr,
    });

    // When marked COMPLETED: Auto-mint Soul-Bound Token (SBT) Repair Certificate
    if (newStatus === 'COMPLETED' && typeof window !== 'undefined') {
      try {
        const sbt = BlockchainService.mintSoulBoundCertificate(
          repair.repair_id,
          repair.device?.model || 'Mobile Device',
          repair.device?.imei || '',
          repair.technician?.full_name || changedBy,
          repair.warranty_period || '90 Days Official Warranty'
        );
        const raw = localStorage.getItem(STORAGE_KEY_SBT_CERTIFICATES);
        const sbtMap: Record<string, SoulBoundTokenNFT> = raw ? JSON.parse(raw) : {};
        sbtMap[repair.repair_id] = sbt;
        localStorage.setItem(STORAGE_KEY_SBT_CERTIFICATES, JSON.stringify(sbtMap));
      } catch (err) {
        console.error('SBT minting error', err);
      }
    }

    this.saveToStorage();
    this.notifyListeners();

    PostHogAnalytics.track('repair_status_changed', {
      repair_id: repair.repair_id,
      previous_status: prevStatus,
      new_status: newStatus,
    });
  }

  public assignTechnician(repairId: string, technicianId: string, adminName = 'Master Admin') {
    const repair = this.getRepairById(repairId);
    const tech = this.technicians.find((t) => t.id === technicianId);
    if (!repair || !tech) return;

    repair.technician_id = tech.id;
    repair.technician = tech;
    repair.updated_at = new Date().toISOString();

    this.auditLogs.unshift({
      id: `log-${Date.now()}`,
      actor_id: 'admin',
      actor_name: adminName,
      actor_role: 'MASTER_ADMIN',
      action: 'ASSIGN_TECHNICIAN',
      entity_type: 'REPAIR',
      entity_id: repair.repair_id,
      new_value: { technician: tech.full_name },
      created_at: new Date().toISOString(),
    });

    this.saveToStorage();
    this.notifyListeners();

    PostHogAnalytics.track('technician_assigned', {
      repair_id: repair.repair_id,
      technician_id: tech.id,
      technician_name: tech.full_name,
    });
  }

  public recordPayment(repairId: string, amount: number, method: Payment['method'], adminName = 'Master Admin') {
    const repair = this.getRepairById(repairId);
    if (!repair) return;

    const nowStr = new Date().toISOString();
    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      repair_id: repair.id,
      amount,
      method,
      transaction_ref: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      payment_status: 'SUCCESS',
      created_by: adminName,
      paid_at: nowStr,
    };

    if (!repair.payments) repair.payments = [];
    repair.payments.push(newPayment);
    repair.payment_status = 'PAID';
    repair.updated_at = nowStr;

    // Blockchain anchoring for payment
    const hash = BlockchainService.createEventHash(repair.repair_id, 'PAYMENT_RECORDED', nowStr, {
      amount,
      method,
      transaction_ref: newPayment.transaction_ref,
    });
    const anchor = BlockchainService.anchorEvent(repair.repair_id, 'PAYMENT_RECORDED', nowStr, hash);
    this.blockchainRecords.unshift({
      id: `bc-${Date.now()}`,
      ...anchor,
      created_at: nowStr,
    });

    this.saveToStorage();
    this.notifyListeners();

    PostHogAnalytics.track('payment_recorded', {
      repair_id: repair.repair_id,
      amount,
      method,
    });
  }

  public getSbtCertificate(repairId: string): SoulBoundTokenNFT | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SBT_CERTIFICATES);
      if (!raw) return null;
      const sbtMap: Record<string, SoulBoundTokenNFT> = JSON.parse(raw);
      return sbtMap[repairId] || null;
    } catch {
      return null;
    }
  }

  public mintSbtCertificate(repairId: string): SoulBoundTokenNFT | null {
    const repair = this.getRepairById(repairId);
    if (!repair) return null;
    const sbt = BlockchainService.mintSoulBoundCertificate(
      repair.repair_id,
      repair.device?.model || 'Mobile Device',
      repair.device?.imei || '',
      repair.technician?.full_name || 'Master Admin',
      repair.warranty_period || '90 Days Official Warranty'
    );
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY_SBT_CERTIFICATES);
      const sbtMap: Record<string, SoulBoundTokenNFT> = raw ? JSON.parse(raw) : {};
      sbtMap[repair.repair_id] = sbt;
      localStorage.setItem(STORAGE_KEY_SBT_CERTIFICATES, JSON.stringify(sbtMap));
      this.notifyListeners();
    }
    return sbt;
  }

  public deleteRepair(repairId: string) {
    this.repairs = this.repairs.filter((r) => r.id !== repairId && r.repair_id !== repairId);
    this.saveToStorage();
    this.notifyListeners();
  }
}

export const foneZoneStore = new FoneZoneStore();
