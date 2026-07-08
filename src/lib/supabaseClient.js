import { createClient } from '@supabase/supabase-js';

// Environment variables check
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const isRealSupabaseConfigured = 
  supabaseUrl && 
  supabaseUrl !== 'YOUR_SUPABASE_URL' && 
  supabaseAnonKey && 
  supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY';

let supabaseInstance;

if (isRealSupabaseConfigured) {
  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
} else {
  // --- MOCK DATABASE IMPLEMENTATION ---
  
  // Initial seed data
  const DEFAULT_PROFILES = [
    { id: 'u1', email: 'admin@transnupersa.com', full_name: 'Admin Transnupersa', role: 'admin' },
    { id: 'u2', email: 'jefe@transnupersa.com', full_name: 'Ing. Juan Delgado', role: 'jefe_mantenimiento' },
    { id: 'u3', email: 'tecnico@transnupersa.com', full_name: 'Carlos Méndez', role: 'tecnico' },
    { id: 'u4', email: 'supervisor@transnupersa.com', full_name: 'Lic. Andrés Paredes', role: 'supervisor' }
  ];

  const DEFAULT_VEHICLES = [
    { id: 'v1', unit_code: 'Unit 101', description: 'Heavy Logistics', plate: 'PBA-1234', brand_model: 'Hino 700', current_mileage: 124500, image_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=300&q=80' },
    { id: 'v2', unit_code: 'Unit 102', description: 'Urban Delivery', plate: 'PBA-5678', brand_model: 'Hino 500', current_mileage: 85200, image_url: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=300&q=80' },
    { id: 'v3', unit_code: 'Unit 103', description: 'Regional Hauling', plate: 'PBA-9012', brand_model: 'Hino 700', current_mileage: 198100, image_url: 'https://images.unsplash.com/photo-1590044591223-9cb7c406085a?auto=format&fit=crop&w=300&q=80' },
    { id: 'v4', unit_code: 'Unit 104', description: 'Urban Delivery', plate: 'PBA-3456', brand_model: 'Hino 500', current_mileage: 52400, image_url: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=300&q=80' },
    { id: 'v5', unit_code: 'Unit 105', description: 'Heavy Logistics', plate: 'PBA-7890', brand_model: 'Hino 700', current_mileage: 165300, image_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=300&q=80' }
  ];

  const DEFAULT_ALERTS = [
    { id: 'a1', vehicle_id: 'v1', category: 'telemetry', label: 'TELEMETRY ALERT', title: '500 km remaining', description: 'Unidad 101 requiere cambio de aceite de motor en 500 km.' },
    { id: 'a2', vehicle_id: 'v2', category: 'compliance', label: 'COMPLIANCE', title: 'Expiring soon', description: 'Placa PBA-5678: Matriculación vehicular expira en 15 días.' },
    { id: 'a3', vehicle_id: 'v3', category: 'critical', label: 'CRITICAL LAG', title: '8 Delayed tasks', description: 'Unidad 103 presenta retraso crítico en mantenimiento del sistema de frenos.' },
    { id: 'a4', vehicle_id: 'v5', category: 'telemetry', label: 'TELEMETRY ALERT', title: 'Engine temp warning', description: 'Unidad 105 reportó alerta de alta temperatura en culata ayer.' }
  ];

  const DEFAULT_ORDERS = [
    { id: 'o1', vehicle_id: 'v3', assigned_to: 'u3', status: 'pendiente', cost: 350.00, description: 'Revisión general de frenos y pastillas por recalentamiento.', diagnostic: '', created_at: '2026-07-01T10:00:00Z', completed_at: null },
    { id: 'o2', vehicle_id: 'v1', assigned_to: 'u3', status: 'en_proceso', cost: 180.00, description: 'Cambio de aceite de motor y filtros de aire/combustible.', diagnostic: '', created_at: '2026-07-02T11:00:00Z', completed_at: null },
    { id: 'o3', vehicle_id: 'v2', assigned_to: 'u3', status: 'finalizado', cost: 120.00, description: 'Rotación de neumáticos y alineación/balanceo.', diagnostic: 'Se rotaron los neumáticos traseros y se corrigió la alineación del eje delantero.', created_at: '2026-06-28T09:00:00Z', completed_at: '2026-06-28T16:00:00Z' },
    { id: 'o4', vehicle_id: 'v4', assigned_to: 'u3', status: 'pendiente', cost: 450.00, description: 'Mantenimiento preventivo del sistema de embrague.', diagnostic: '', created_at: '2026-07-05T08:30:00Z', completed_at: null }
  ];

  // Helper helper to initialize localStorage
  const initStorage = (key, defaultData) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify(defaultData));
    }
    return JSON.parse(localStorage.getItem(key));
  };

  // State initialization
  let profiles = initStorage('t_profiles', DEFAULT_PROFILES);
  let vehicles = initStorage('t_vehicles', DEFAULT_VEHICLES);
  let alerts = initStorage('t_alerts', DEFAULT_ALERTS);
  let orders = initStorage('t_orders', DEFAULT_ORDERS);
  let currentSession = JSON.parse(localStorage.getItem('t_session')) || null;

  const authCallbacks = [];

  const notifyAuthChange = (event, session) => {
    authCallbacks.forEach(cb => cb(event, session));
  };

  // Mock Supabase Auth Client
  const mockAuth = {
    async getSession() {
      return { data: { session: currentSession }, error: null };
    },
    onAuthStateChange(callback) {
      authCallbacks.push(callback);
      // Fire immediately with current session
      setTimeout(() => callback(currentSession ? 'SIGNED_IN' : 'SIGNED_OUT', currentSession), 0);
      return {
        data: {
          subscription: {
            unsubscribe() {
              const idx = authCallbacks.indexOf(callback);
              if (idx !== -1) authCallbacks.splice(idx, 1);
            }
          }
        }
      };
    },
    async signInWithPassword({ email, password }) {
      // For simple testing, bypass password check and find user by email
      const user = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      if (user) {
        currentSession = {
          user: {
            id: user.id,
            email: user.email,
            user_metadata: {
              full_name: user.full_name,
              role: user.role
            }
          },
          expires_at: Math.floor(Date.now() / 1000) + 3600
        };
        localStorage.setItem('t_session', JSON.stringify(currentSession));
        notifyAuthChange('SIGNED_IN', currentSession);
        return { data: currentSession, error: null };
      }
      return { data: null, error: { message: 'Credenciales inválidas. Use uno de los correos: admin@transnupersa.com, jefe@transnupersa.com, tecnico@transnupersa.com, supervisor@transnupersa.com' } };
    },
    async signOut() {
      currentSession = null;
      localStorage.removeItem('t_session');
      notifyAuthChange('SIGNED_OUT', null);
      return { error: null };
    },
    async signUp({ email, password, options }) {
      const existingUser = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        return { data: null, error: { message: 'El usuario ya existe.' } };
      }
      const role = options?.data?.role || 'tecnico';
      const full_name = options?.data?.full_name || email.split('@')[0];
      const newUser = {
        id: 'u_' + Math.random().toString(36).substr(2, 9),
        email,
        full_name,
        role
      };
      profiles.push(newUser);
      localStorage.setItem('t_profiles', JSON.stringify(profiles));
      return { data: { user: { id: newUser.id, email: newUser.email } }, error: null };
    }
  };

  // Chainable Query Builder Mock
  class QueryBuilder {
    constructor(tableName, data) {
      this.tableName = tableName;
      this.data = JSON.parse(JSON.stringify(data)); // deep clone
      this.error = null;
    }

    select(fields) {
      // For mocking, we'll support returning nested items for relations
      if (this.tableName === 'maintenance_alerts' || this.tableName === 'maintenance_orders') {
        const vehiclesList = JSON.parse(localStorage.getItem('t_vehicles') || '[]');
        this.data = this.data.map(item => {
          const v = vehiclesList.find(veh => veh.id === item.vehicle_id);
          return { ...item, vehicles: v };
        });
      }
      if (this.tableName === 'maintenance_orders') {
        const profilesList = JSON.parse(localStorage.getItem('t_profiles') || '[]');
        this.data = this.data.map(item => {
          const profile = profilesList.find(p => p.id === item.assigned_to);
          return { ...item, profiles: profile };
        });
      }
      return this;
    }

    eq(column, value) {
      this.data = this.data.filter(item => {
        if (column.includes('.')) {
          // nested check (e.g. 'profiles.role')
          const parts = column.split('.');
          return item[parts[0]]?.[parts[1]] === value;
        }
        return item[column] === value;
      });
      return this;
    }

    ilike(column, pattern) {
      const cleanPattern = pattern.replace(/%/g, '').toLowerCase();
      this.data = this.data.filter(item => {
        const val = item[column];
        return val && val.toString().toLowerCase().includes(cleanPattern);
      });
      return this;
    }

    order(column, { ascending = true } = {}) {
      this.data.sort((a, b) => {
        const valA = a[column];
        const valB = b[column];
        if (valA < valB) return ascending ? -1 : 1;
        if (valA > valB) return ascending ? 1 : -1;
        return 0;
      });
      return this;
    }

    async insert(rows) {
      const currentList = JSON.parse(localStorage.getItem(`t_${this.tableName}`) || '[]');
      const newRows = (Array.isArray(rows) ? rows : [rows]).map(row => ({
        id: row.id || `${this.tableName[0]}_` + Math.random().toString(36).substr(2, 9),
        created_at: new Date().toISOString(),
        ...row
      }));
      const updatedList = [...currentList, ...newRows];
      localStorage.setItem(`t_${this.tableName}`, JSON.stringify(updatedList));
      this.data = newRows;
      return { data: newRows, error: null };
    }

    async update(changes) {
      const currentList = JSON.parse(localStorage.getItem(`t_${this.tableName}`) || '[]');
      let updated = [];
      const updatedList = currentList.map(item => {
        // Evaluate matching records using the filters already set
        const matchesFilters = this.data.some(d => d.id === item.id);
        if (matchesFilters) {
          const updatedItem = { ...item, ...changes };
          updated.push(updatedItem);
          return updatedItem;
        }
        return item;
      });
      localStorage.setItem(`t_${this.tableName}`, JSON.stringify(updatedList));
      this.data = updated;
      return { data: updated, error: null };
    }

    async delete() {
      const currentList = JSON.parse(localStorage.getItem(`t_${this.tableName}`) || '[]');
      const idsToDelete = this.data.map(d => d.id);
      const updatedList = currentList.filter(item => !idsToDelete.includes(item.id));
      localStorage.setItem(`t_${this.tableName}`, JSON.stringify(updatedList));
      return { data: this.data, error: null };
    }

    // Resolves the promise
    then(onfulfilled, onrejected) {
      return Promise.resolve({ data: this.data, error: this.error }).then(onfulfilled, onrejected);
    }
  }

  const mockFrom = (tableName) => {
    const rawData = initStorage(`t_${tableName}`, 
      tableName === 'profiles' ? DEFAULT_PROFILES :
      tableName === 'vehicles' ? DEFAULT_VEHICLES :
      tableName === 'maintenance_alerts' ? DEFAULT_ALERTS :
      tableName === 'maintenance_orders' ? DEFAULT_ORDERS : []
    );
    return new QueryBuilder(tableName, rawData);
  };

  supabaseInstance = {
    auth: mockAuth,
    from: mockFrom
  };
}

export const supabase = supabaseInstance;
export const isRealSupabase = isRealSupabaseConfigured;
export { isRealSupabaseConfigured };
