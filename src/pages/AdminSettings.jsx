import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle,
  Mail,
  User,
  Shield
} from 'lucide-react';

export default function AdminSettings() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // New User state
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('tecnico');
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('full_name', { ascending: true });
      if (error) throw error;
      setUsers(data || []);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId);
      
      if (error) throw error;
      
      // Update local state
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      console.error('Error updating role:', err);
      alert('Error al actualizar el rol: ' + err.message);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreateSuccess(false);

    if (!email || !fullName) {
      setCreateError('Por favor complete todos los campos obligatorios');
      return;
    }

    setCreateLoading(true);
    try {
      // Sign up in supabase auth (automatically triggers profile creation)
      const { data, error } = await supabase.auth.signUp({
        email,
        password: 'Password123!', // default password for mock/new users
        options: {
          data: {
            full_name: fullName,
            role: role
          }
        }
      });

      if (error) throw error;

      setCreateSuccess(true);
      setEmail('');
      setFullName('');
      setRole('tecnico');
      
      fetchUsers();
    } catch (err) {
      console.error('Error creating user:', err);
      setCreateError(err.message || 'Error al registrar el usuario');
    } finally {
      setCreateLoading(false);
    }
  };

  // Role counters
  const adminCount = users.filter(u => u.role === 'admin').length;
  const jefeCount = users.filter(u => u.role === 'jefe_mantenimiento').length;
  const techCount = users.filter(u => u.role === 'tecnico').length;
  const superCount = users.filter(u => u.role === 'supervisor').length;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-extrabold text-navy-900">System Configurations</h2>
        <p className="text-xs text-gray-500 font-medium">Panel de administración de usuarios, asignación de roles y privilegios de acceso</p>
      </div>

      {/* Role Distribution Panel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm text-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Administradores</span>
          <span className="text-2xl font-extrabold text-navy-900 mt-1 block">{adminCount}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm text-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Jefes Maint.</span>
          <span className="text-2xl font-extrabold text-accent-orange mt-1 block">{jefeCount}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm text-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Técnicos</span>
          <span className="text-2xl font-extrabold text-navy-600 mt-1 block">{techCount}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm text-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Supervisores</span>
          <span className="text-2xl font-extrabold text-green-600 mt-1 block">{superCount}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* User List Table (Span 2) */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center space-x-2">
            <Users className="w-5 h-5 text-accent-orange" />
            <h3 className="font-extrabold text-navy-900 text-sm uppercase tracking-wider">Usuarios Registrados</h3>
          </div>

          {loading ? (
            <div className="py-20 flex justify-center">
              <span className="w-8 h-8 border-3 border-gray-200 border-t-accent-orange rounded-full animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Nombre Completo</th>
                    <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Correo Electrónico</th>
                    <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Rol de Acceso</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 font-bold text-navy-900 text-sm">
                        {u.full_name}
                      </td>
                      <td className="p-4 text-gray-600 font-medium text-sm">
                        {u.email}
                      </td>
                      <td className="p-4">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="px-3 py-1.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-xs font-semibold text-gray-700 outline-none cursor-pointer"
                        >
                          <option value="admin">Administrador</option>
                          <option value="jefe_mantenimiento">Jefe Mantenimiento</option>
                          <option value="tecnico">Técnico Mecánico</option>
                          <option value="supervisor">Supervisor / Gerente</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add User Panel */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center space-x-2">
            <UserPlus className="w-5 h-5 text-accent-orange" />
            <h3 className="font-extrabold text-navy-900 text-sm uppercase tracking-wider">Registrar Usuario</h3>
          </div>

          <form onSubmit={handleCreateUser} className="p-6 space-y-4">
            {createError && (
              <div className="p-3 bg-alert-red-light border-l-4 border-alert-red rounded text-alert-red text-xs font-semibold flex items-center">
                <AlertCircle className="w-4 h-4 mr-2" />
                <span>{createError}</span>
              </div>
            )}

            {createSuccess && (
              <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded text-green-700 text-xs font-semibold flex items-center">
                <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                <span>¡Usuario registrado con éxito! Contraseña: Password123!</span>
              </div>
            )}

            {/* Full Name */}
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">NOMBRE COMPLETO *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="ej. Carlos Delgado"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm outline-none transition-all"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">CORREO ELECTRÓNICO *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  placeholder="ej. carlos@transnupersa.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm outline-none transition-all"
                />
              </div>
            </div>

            {/* Role Select */}
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">ROL DE ACCESO *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                  <Shield className="w-4 h-4" />
                </span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full pl-8 pr-8 py-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm font-semibold text-gray-700 outline-none transition-all cursor-pointer"
                >
                  <option value="admin">Administrador</option>
                  <option value="jefe_mantenimiento">Jefe Mantenimiento</option>
                  <option value="tecnico">Técnico Mecánico</option>
                  <option value="supervisor">Supervisor / Gerente</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={createLoading}
              className="w-full py-2.5 bg-accent-orange hover:bg-accent-orange-hover text-white text-sm font-semibold rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center"
            >
              {createLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : 'Registrar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
