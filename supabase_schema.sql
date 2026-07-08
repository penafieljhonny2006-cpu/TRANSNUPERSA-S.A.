-- ==========================================
-- TRANSNUPERSA S.A. - FLEET MANAGEMENT PORTAL
-- SUPABASE POSTGRESQL SCHEMA INITIALIZATION
-- ==========================================

-- 1. Create Profiles Table (extends Auth.Users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  role TEXT CHECK (role IN ('admin', 'jefe_mantenimiento', 'tecnico', 'supervisor')) DEFAULT 'tecnico',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS) on Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. Create Vehicles Table
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  unit_code TEXT NOT NULL UNIQUE,
  description TEXT,
  plate TEXT NOT NULL UNIQUE,
  brand_model TEXT NOT NULL,
  current_mileage INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Vehicles
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;

-- 3. Create Maintenance Alerts Table
CREATE TABLE IF NOT EXISTS public.maintenance_alerts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('telemetry', 'compliance', 'critical')),
  label TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Maintenance Alerts
ALTER TABLE public.maintenance_alerts ENABLE ROW LEVEL SECURITY;

-- 4. Create Maintenance Orders Table
CREATE TABLE IF NOT EXISTS public.maintenance_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('pendiente', 'en_proceso', 'finalizado')) DEFAULT 'pendiente',
  cost NUMERIC(12, 2) DEFAULT 0.00,
  description TEXT NOT NULL,
  diagnostic TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Enable RLS on Maintenance Orders
ALTER TABLE public.maintenance_orders ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Profiles policies
CREATE POLICY "Allow public read-only profiles access" 
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Allow admin update access on profiles" 
  ON public.profiles FOR UPDATE TO authenticated 
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Vehicles policies
CREATE POLICY "Allow authenticated users to read vehicles" 
  ON public.vehicles FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow write access to vehicles for admin & jefe" 
  ON public.vehicles FOR ALL TO authenticated 
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('admin', 'jefe_mantenimiento')
  ));

-- Maintenance Alerts policies
CREATE POLICY "Allow authenticated users to read alerts" 
  ON public.maintenance_alerts FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow write access to alerts for admin & jefe" 
  ON public.maintenance_alerts FOR ALL TO authenticated 
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('admin', 'jefe_mantenimiento')
  ));

-- Maintenance Orders policies
CREATE POLICY "Allow authenticated users to read orders" 
  ON public.maintenance_orders FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow write access to orders for admin & jefe" 
  ON public.maintenance_orders FOR ALL TO authenticated 
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('admin', 'jefe_mantenimiento')
  ));

CREATE POLICY "Allow technicians to update their assigned orders" 
  ON public.maintenance_orders FOR UPDATE TO authenticated 
  USING (assigned_to = auth.uid())
  WITH CHECK (assigned_to = auth.uid());

-- ==========================================
-- AUTOMATIC PROFILE CREATION TRIGGER
-- ==========================================
-- Automatically inserts a new profile row when a user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'role', 'tecnico')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==========================================
-- SEED DATA (EXCLUDE IN PRODUCTION IF PREFERRED)
-- ==========================================

-- Note: In your actual Supabase instance, first sign up users to generate their UUIDs,
-- then associate those UUIDs as profiles role updates or order assignments.
-- The following are mock inserts for the database structure.

/*
INSERT INTO public.vehicles (unit_code, description, plate, brand_model, current_mileage, image_url) VALUES
('Unit 101', 'Heavy Logistics', 'PBA-1234', 'Hino 700', 124500, 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=300&q=80'),
('Unit 102', 'Urban Delivery', 'PBA-5678', 'Hino 500', 85200, 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=300&q=80'),
('Unit 103', 'Regional Hauling', 'PBA-9012', 'Hino 700', 198100, 'https://images.unsplash.com/photo-1590044591223-9cb7c406085a?auto=format&fit=crop&w=300&q=80'),
('Unit 104', 'Urban Delivery', 'PBA-3456', 'Hino 500', 52400, 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=300&q=80'),
('Unit 105', 'Heavy Logistics', 'PBA-7890', 'Hino 700', 165300, 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=300&q=80');
*/
