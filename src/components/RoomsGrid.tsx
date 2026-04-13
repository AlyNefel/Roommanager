import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  Bed, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Info
} from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';
import { Room } from '../types';
import AddRoomModal from './AddRoomModal';

interface RoomsGridProps {
  rooms: Room[];
  onRoomClick: (room: Room) => void;
}

export default function RoomsGrid({ rooms, onRoomClick }: RoomsGridProps) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [isAddingRoom, setIsAddingRoom] = useState(false);

  const filteredRooms = rooms.filter(room => {
    const matchesFilter = filter === 'all' || room.status === filter;
    const matchesSearch = room.id.toLowerCase().includes(search.toLowerCase()) || 
                          room.type.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Rooms Management</h1>
          <p className="text-gray-500 mt-1">Monitor and manage all 19 hotel rooms in real-time.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search rooms..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all w-64"
            />
          </div>
          <button 
            onClick={() => setIsAddingRoom(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/10"
          >
            <Plus className="w-4 h-4" />
            Add Room
          </button>
        </div>
      </header>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {['all', 'available', 'occupied', 'cleaning', 'maintenance'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium capitalize whitespace-nowrap transition-all",
              filter === status 
                ? "bg-gray-900 text-white" 
                : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
            )}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {filteredRooms.map((room) => (
          <RoomCard key={room.id} room={room} onClick={() => onRoomClick(room)} />
        ))}
      </div>

      {isAddingRoom && (
        <AddRoomModal onClose={() => setIsAddingRoom(false)} />
      )}
    </div>
  );
}

function RoomCard({ room, onClick, ...props }: { room: Room; onClick: () => void; [key: string]: any }) {
  const statusConfig: any = {
    available: { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', label: 'Available' },
    occupied: { icon: Bed, color: 'text-blue-600', bg: 'bg-blue-50', label: 'Occupied' },
    cleaning: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', label: 'Cleaning' },
    maintenance: { icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-50', label: 'Maintenance' },
  };

  const config = statusConfig[room.status];

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group relative overflow-hidden"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn("p-2.5 rounded-xl", config.bg, config.color)}>
          <config.icon className="w-6 h-6" />
        </div>
        <button className="text-gray-400 hover:text-gray-600 p-1">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-1">
        <div className="flex items-baseline gap-2">
          <h3 className="text-2xl font-bold text-gray-900">Room {room.id}</h3>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{room.type}</span>
        </div>
        <p className="text-sm font-medium text-gray-500">{formatCurrency(room.pricePerNight)} / night</p>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <span className={cn(
          "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
          config.bg, config.color
        )}>
          {config.label}
        </span>
        <button className="text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-sm font-bold">
          Details
          <Info className="w-4 h-4" />
        </button>
      </div>
      
      {/* Visual indicator for occupied rooms */}
      {room.status === 'occupied' && (
        <div className="absolute top-0 right-0 w-16 h-16 -mr-8 -mt-8 bg-blue-600/10 rounded-full blur-2xl" />
      )}
    </div>
  );
}
