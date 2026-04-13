import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Mail, 
  Calendar, 
  CreditCard, 
  ExternalLink,
  UserCheck,
  UserMinus
} from 'lucide-react';
import { Stay } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { format } from 'date-fns';

interface ClientsListProps {
  stays: Stay[];
}

export default function ClientsList({ stays }: ClientsListProps) {
  const [search, setSearch] = useState('');

  // Get unique clients from stays
  const clients = Array.from(new Set(stays.map(s => s.clientName))).map(name => {
    const clientStays = stays.filter(s => s.clientName === name);
    const latestStay = clientStays.sort((a, b) => 
      new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime()
    )[0];
    
    return {
      name,
      totalStays: clientStays.length,
      lastStay: latestStay.checkInDate,
      status: latestStay.status === 'active' ? 'In House' : 'Checked Out',
      totalSpent: clientStays.reduce((acc, s) => acc + s.totalPrice, 0),
      idImage: latestStay.clientIdImage
    };
  });

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Guest Management</h1>
          <p className="text-gray-500 mt-1">View and manage your hotel's guest database.</p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search guests..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all w-64"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900">Total Guests</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">{clients.length}</p>
          <p className="text-sm text-gray-500 mt-1">Unique guests in your database</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900">Currently In House</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {clients.filter(c => c.status === 'In House').length}
          </p>
          <p className="text-sm text-gray-500 mt-1">Guests currently staying with you</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Guest Name</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Total Stays</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Last Visit</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Total Spent</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">ID Image</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-medium">
                    No guests found.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <tr key={client.name} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                          {client.name.charAt(0)}
                        </div>
                        <span className="font-bold text-gray-900">{client.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                        client.status === 'In House' ? "bg-blue-50 text-blue-600" : "bg-gray-100 text-gray-500"
                      )}>
                        {client.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{client.totalStays} visits</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {format(new Date(client.lastStay), 'MMM dd, yyyy')}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-gray-900">
                      {formatCurrency(client.totalSpent)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {client.idImage ? (
                        <a 
                          href={client.idImage} 
                          target="_blank" 
                          rel="noreferrer"
                          className="text-blue-600 hover:text-blue-700 font-bold text-sm flex items-center justify-end gap-1"
                        >
                          View ID
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      ) : (
                        <span className="text-gray-400 text-xs italic">No ID uploaded</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
