import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  BedDouble, 
  Users, 
  Receipt, 
  History, 
  Settings, 
  LogOut,
  ChevronRight,
  Hotel,
  Wallet
} from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  user: any;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'rooms', label: 'Rooms Management', icon: BedDouble },
  { id: 'clients', label: 'Clients & Stays', icon: Users },
  { id: 'expenses', label: 'Daily Expenses', icon: Wallet },
  { id: 'history', label: 'Logs & History', icon: History },
  { id: 'invoices', label: 'Invoices', icon: Receipt },
];

export default function Sidebar({ activeSection, setActiveSection, user }: SidebarProps) {
  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.reload();
  };

  return (
    <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3 border-b border-sidebar-accent">
        <div className="bg-blue-600 p-2 rounded-lg">
          <Hotel className="w-6 h-6 text-white" />
        </div>
        <span className="font-bold text-xl tracking-tight">LuxeStay</span>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            className={cn(
              "w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group",
              activeSection === item.id 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" 
                : "hover:bg-sidebar-accent text-gray-400 hover:text-white"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon className={cn("w-5 h-5", activeSection === item.id ? "text-white" : "group-hover:text-white")} />
              <span className="font-medium">{item.label}</span>
            </div>
            {activeSection === item.id && <ChevronRight className="w-4 h-4" />}
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-sidebar-accent">
        {user && (
          <div className="bg-sidebar-accent/50 p-4 rounded-xl mb-4">
            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Logged in as</p>
            <p className="text-sm font-medium truncate">{user.email}</p>
          </div>
        )}
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
