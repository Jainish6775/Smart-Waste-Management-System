import { useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';

export default function Users() {
  const [users] = useState([
    { id: 'u1', name: 'SIH Citizen User', email: 'citizen@nirvana.demo', role: 'CITIZEN', phone: '+91-9876543210', status: 'ACTIVE' },
    { id: 'u2', name: 'Municipal Command Admin', email: 'admin@nirvana.demo', role: 'ADMIN', phone: '+91-9876543211', status: 'ACTIVE' },
    { id: 'u3', name: 'Fleet Driver T101', email: 'driver@nirvana.demo', role: 'DRIVER', phone: '+91-9876543212', status: 'ACTIVE' },
  ]);

  const columns = [
    { header: 'User Name', accessor: (row: any) => <span className="font-bold text-white text-xs">{row.name}</span> },
    { header: 'Email Address', accessor: (row: any) => <span className="font-mono text-xs text-emerald-400">{row.email}</span> },
    { header: 'System Role', accessor: (row: any) => <StatusBadge value={row.role} type="status" /> },
    { header: 'Phone Number', accessor: (row: any) => <span className="font-mono text-xs text-slate-300">{row.phone}</span> },
    { header: 'Account Status', accessor: (row: any) => <span className="text-xs font-bold text-emerald-400">● {row.status}</span> },
  ];

  return (
    <div className="space-y-6">
      <HeaderBar
        title="User Access Management"
        subtitle="Manage platform accounts across Citizen, Municipal Admin & Fleet Driver roles"
      />

      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            👥 Registered Accounts ({users.length})
          </span>
          <span className="demo-badge text-[10px]">BCRYPT SECURED</span>
        </div>

        <DataTable data={users} columns={columns} emptyMessage="No users found." />
      </div>
    </div>
  );
}
