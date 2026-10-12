// FoneZone Domain Models & TypeScript Schemas

export type UserRole = 'MASTER_ADMIN' | 'TECHNICIAN' | 'CUSTOMER';

export type RepairStatus =
  | 'RECEIVED'
  | 'INITIAL_INSPECTION'
  | 'DIAGNOSIS'
  | 'ESTIMATE_PENDING'
  | 'ESTIMATE_APPROVED'
  | 'ESTIMATE_REJECTED'
  | 'WAITING_FOR_PARTS'
  | 'REPAIR_IN_PROGRESS'
  | 'QUALITY_CHECK'
  | 'READY_FOR_PICKUP'
  | 'COMPLETED'
  | 'CANCELLED';

export type RepairPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
export type ProblemCategory = 'HARDWARE' | 'SOFTWARE';
export type PaymentMethod = 'CASH' | 'UPI' | 'CARD' | 'ONLINE' | 'OTHER';
export type PaymentStatus = 'PENDING' | 'PARTIAL' | 'PAID';
export type TechStatus = 'AVAILABLE' | 'BUSY' | 'OFFLINE';
export type ConditionLevel = 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'DAMAGED';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  full_name: string;
  mobile_number: string;
  email?: string;
  alt_contact?: string;
  address?: string;
  created_at: string;
}

export interface Technician {
  id: string;
  profile_id?: string;
  full_name: string;
  email: string;
  password?: string;
  phone: string;
  specialization: string;
  status: TechStatus;
  account_status: 'ENABLED' | 'DISABLED';
  active_repairs_count?: number;
  service_revenue?: number;
  total_generated?: number;
  created_at: string;
}

export interface Device {
  id: string;
  customer_id: string;
  brand: string;
  model: string;
  imei: string;
  serial_number?: string;
  color?: string;
  storage?: string;
  passcode?: string;
  purchase_date?: string;
  warranty_status?: string;
  created_at: string;
}

export interface RepairConditionReport {
  id: string;
  repair_id: string;
  screen_condition: ConditionLevel;
  back_panel_condition: ConditionLevel;
  camera_condition: ConditionLevel;
  speaker_condition: ConditionLevel;
  mic_condition: ConditionLevel;
  charging_port_condition: ConditionLevel;
  buttons_condition: ConditionLevel;
  battery_condition: ConditionLevel;
  water_damage: boolean;
  physical_damage: boolean;
  existing_scratches?: string;
  missing_accessories?: string;
  photos_urls: string[];
  created_at: string;
}

export interface RepairStatusHistory {
  id: string;
  repair_id: string;
  previous_status?: RepairStatus;
  new_status: RepairStatus;
  changed_by: string;
  notes?: string;
  created_at: string;
}

export interface InventoryItem {
  id: string;
  part_number: string;
  part_name: string;
  brand: string;
  compatible_devices: string;
  quantity: number;
  min_stock: number;
  cost_price: number;
  selling_price: number;
  supplier: string;
  created_at: string;
  updated_at: string;
}

export interface RepairPart {
  id: string;
  repair_id: string;
  inventory_id?: string;
  part_name: string;
  quantity: number;
  unit_price: number;
  status: 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'INSTALLED';
  requested_by?: string;
  created_at: string;
}

export interface EstimateLineItem {
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
}

export interface Estimate {
  id: string;
  repair_id: string;
  line_items: EstimateLineItem[];
  labor_cost: number;
  total_amount: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  customer_response_at?: string;
  created_at: string;
}

export interface Payment {
  id: string;
  repair_id: string;
  amount: number;
  method: PaymentMethod;
  transaction_ref?: string;
  payment_status: 'SUCCESS' | 'PENDING' | 'FAILED';
  created_by?: string;
  paid_at: string;
}

export interface RepairJob {
  id: string;
  repair_id: string; // e.g. FZ-2026-000184
  customer_id: string;
  device_id: string;
  technician_id?: string;
  current_status: RepairStatus;
  priority: RepairPriority;
  problem_category: ProblemCategory;
  part_quality_preference?: 'ORIGINAL' | 'AFTER_MARKET_COPY';
  selected_hardware_component?: string;
  estimated_part_price?: number;
  problem_description: string;
  diagnosis?: string;
  repair_notes?: string;
  internal_notes?: string;
  expected_completion?: string;
  labor_cost: number;
  parts_cost: number;
  discount: number;
  tax: number;
  total_cost: number;
  payment_status: PaymentStatus;
  warranty_period: string;
  price_locked?: boolean;
  price_change_requested?: boolean;
  price_change_request_reason?: string;
  price_change_request_date?: string;
  proposed_parts_cost?: number;
  proposed_labor_cost?: number;
  created_at: string;
  updated_at: string;

  // Joined fields
  customer?: Customer;
  device?: Device;
  technician?: Technician;
  condition_report?: RepairConditionReport;
  status_history?: RepairStatusHistory[];
  parts_used?: RepairPart[];
  payments?: Payment[];
  estimates?: Estimate[];
}

export interface AuditLog {
  id: string;
  actor_id: string;
  actor_name: string;
  actor_role: UserRole | string;
  action: string;
  entity_type: string;
  entity_id: string;
  previous_value?: Record<string, unknown>;
  new_value?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface SecurityEvent {
  id: string;
  event_type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  ip_address?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface BlockchainRecord {
  id: string;
  repair_id: string;
  event_type: string;
  event_timestamp: string;
  event_hash: string;
  transaction_ref: string;
  verified: boolean;
  created_at: string;
}

export interface BlacklistedIMEI {
  id: string;
  imei: string;
  reason: string;
  reported_by: string; // technician name or admin
  reported_by_role: 'TECHNICIAN' | 'MASTER_ADMIN';
  severity: 'STOLEN' | 'FRAUD' | 'SUSPICIOUS' | 'BLACKLISTED';
  customer_name?: string;
  repair_id?: string;
  created_at: string;
}

export interface IMEICheckResult {
  imei: string;
  isValid: boolean; // Luhn algorithm check
  isBlacklisted: boolean;
  blacklistRecord?: BlacklistedIMEI;
  tac?: string;       // Type Allocation Code (first 8 digits) - identifies manufacturer/model
  manufacturer?: string;
  validationErrors: string[];
}
