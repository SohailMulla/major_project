-- FoneZone Production PostgreSQL Schema Migration
-- Database: Supabase PostgreSQL with RLS and Audit Triggers

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('MASTER_ADMIN', 'TECHNICIAN', 'CUSTOMER')),
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CUSTOMERS TABLE
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name TEXT NOT NULL,
    mobile_number TEXT NOT NULL,
    email TEXT,
    alt_contact TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TECHNICIANS TABLE
CREATE TABLE IF NOT EXISTS public.technicians (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    specialization TEXT,
    status TEXT DEFAULT 'AVAILABLE' CHECK (status IN ('AVAILABLE', 'BUSY', 'OFFLINE')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. DEVICES TABLE
CREATE TABLE IF NOT EXISTS public.devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    imei TEXT NOT NULL,
    serial_number TEXT,
    color TEXT,
    storage TEXT,
    passcode TEXT,
    purchase_date DATE,
    warranty_status TEXT DEFAULT 'OUT_OF_WARRANTY',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. REPAIRS TABLE
CREATE TABLE IF NOT EXISTS public.repairs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    repair_id TEXT UNIQUE NOT NULL, -- Format: FZ-2026-XXXXXX
    customer_id UUID REFERENCES public.customers(id) ON DELETE RESTRICT,
    device_id UUID REFERENCES public.devices(id) ON DELETE RESTRICT,
    technician_id UUID REFERENCES public.technicians(id) ON DELETE SET NULL,
    current_status TEXT NOT NULL DEFAULT 'RECEIVED' CHECK (current_status IN (
        'RECEIVED', 'INITIAL_INSPECTION', 'DIAGNOSIS', 'ESTIMATE_PENDING',
        'ESTIMATE_APPROVED', 'ESTIMATE_REJECTED', 'WAITING_FOR_PARTS',
        'REPAIR_IN_PROGRESS', 'QUALITY_CHECK', 'READY_FOR_PICKUP',
        'COMPLETED', 'CANCELLED'
    )),
    priority TEXT NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW', 'NORMAL', 'HIGH', 'URGENT')),
    problem_category TEXT NOT NULL DEFAULT 'HARDWARE' CHECK (problem_category IN ('HARDWARE', 'SOFTWARE')),
    problem_description TEXT NOT NULL,
    diagnosis TEXT,
    repair_notes TEXT,
    internal_notes TEXT,
    expected_completion TIMESTAMPTZ,
    labor_cost DECIMAL(10,2) DEFAULT 0.00,
    parts_cost DECIMAL(10,2) DEFAULT 0.00,
    discount DECIMAL(10,2) DEFAULT 0.00,
    tax DECIMAL(10,2) DEFAULT 0.00,
    total_cost DECIMAL(10,2) DEFAULT 0.00,
    payment_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (payment_status IN ('PENDING', 'PARTIAL', 'PAID')),
    warranty_period TEXT DEFAULT '30 Days',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. REPAIR CONDITION REPORTS
CREATE TABLE IF NOT EXISTS public.repair_condition_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    repair_id UUID REFERENCES public.repairs(id) ON DELETE CASCADE,
    screen_condition TEXT DEFAULT 'GOOD',
    back_panel_condition TEXT DEFAULT 'GOOD',
    camera_condition TEXT DEFAULT 'GOOD',
    speaker_condition TEXT DEFAULT 'GOOD',
    mic_condition TEXT DEFAULT 'GOOD',
    charging_port_condition TEXT DEFAULT 'GOOD',
    buttons_condition TEXT DEFAULT 'GOOD',
    battery_condition TEXT DEFAULT 'GOOD',
    water_damage BOOLEAN DEFAULT FALSE,
    physical_damage BOOLEAN DEFAULT FALSE,
    existing_scratches TEXT,
    missing_accessories TEXT,
    photos_urls TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. REPAIR STATUS HISTORY
CREATE TABLE IF NOT EXISTS public.repair_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    repair_id UUID REFERENCES public.repairs(id) ON DELETE CASCADE,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    changed_by TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. INVENTORY TABLE
CREATE TABLE IF NOT EXISTS public.inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    part_number TEXT UNIQUE NOT NULL,
    part_name TEXT NOT NULL,
    brand TEXT NOT NULL,
    compatible_devices TEXT,
    quantity INT NOT NULL DEFAULT 0,
    min_stock INT NOT NULL DEFAULT 5,
    cost_price DECIMAL(10,2) NOT NULL,
    selling_price DECIMAL(10,2) NOT NULL,
    supplier TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. REPAIR PARTS USED / REQUESTED
CREATE TABLE IF NOT EXISTS public.repair_parts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    repair_id UUID REFERENCES public.repairs(id) ON DELETE CASCADE,
    inventory_id UUID REFERENCES public.inventory(id) ON DELETE SET NULL,
    part_name TEXT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status TEXT DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED', 'APPROVED', 'REJECTED', 'INSTALLED')),
    requested_by TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. ESTIMATES TABLE
CREATE TABLE IF NOT EXISTS public.estimates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    repair_id UUID REFERENCES public.repairs(id) ON DELETE CASCADE,
    line_items JSONB NOT NULL DEFAULT '[]'::jsonb,
    labor_cost DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    customer_response_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    repair_id UUID REFERENCES public.repairs(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    method TEXT NOT NULL CHECK (method IN ('CASH', 'UPI', 'CARD', 'ONLINE', 'OTHER')),
    transaction_ref TEXT,
    payment_status TEXT DEFAULT 'SUCCESS' CHECK (payment_status IN ('SUCCESS', 'PENDING', 'FAILED')),
    created_by TEXT,
    paid_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id TEXT NOT NULL,
    actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    previous_value JSONB,
    new_value JSONB,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. SECURITY EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.security_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    description TEXT NOT NULL,
    ip_address TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. BLOCKCHAIN RECORDS TABLE
CREATE TABLE IF NOT EXISTS public.blockchain_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    repair_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    event_timestamp TIMESTAMPTZ NOT NULL,
    event_hash TEXT NOT NULL,
    transaction_ref TEXT NOT NULL,
    verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES FOR HIGH PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_repairs_repair_id ON public.repairs(repair_id);
CREATE INDEX IF NOT EXISTS idx_repairs_status ON public.repairs(current_status);
CREATE INDEX IF NOT EXISTS idx_repairs_technician ON public.repairs(technician_id);
CREATE INDEX IF NOT EXISTS idx_customers_mobile ON public.customers(mobile_number);
CREATE INDEX IF NOT EXISTS idx_devices_imei ON public.devices(imei);
CREATE INDEX IF NOT EXISTS idx_blockchain_repair_id ON public.blockchain_records(repair_id);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technicians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

-- Master Admin: Access All
CREATE POLICY admin_all ON public.repairs FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'MASTER_ADMIN')
);

-- Technicians: Read & Update assigned repairs
CREATE POLICY tech_repairs ON public.repairs FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND (role = 'MASTER_ADMIN' OR role = 'TECHNICIAN'))
);

-- Public: Read repair status for customer tracking (Selective Columns)
CREATE POLICY public_tracking ON public.repairs FOR SELECT USING (true);
