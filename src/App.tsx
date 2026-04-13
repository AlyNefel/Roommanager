import React, { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy,
  addDoc,
  setDoc, 
  doc, 
  getDoc, 
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebase';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import RoomsGrid from './components/RoomsGrid';
import RoomDetailsModal from './components/RoomDetailsModal';
import Expenses from './components/Expenses';
import HistoryLogs from './components/HistoryLogs';
import Invoices from './components/Invoices';
import ClientsList from './components/ClientsList';
import { Room, Stay, Expense, Log } from './types';
import { seedRooms } from './lib/seed';
import { Toaster, toast } from 'sonner';
import { Hotel, Loader2 } from 'lucide-react';
import { handleFirestoreError, OperationType } from './lib/firestore-utils';
import AuthScreen from './components/AuthScreen';
import { authApi } from './lib/api';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('dashboard');
  
  const [rooms, setRooms] = useState<Room[]>([]);
  const [stays, setStays] = useState<Stay[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const userData = await authApi.me();
        setUser(userData);
        if (userData.email === 'aliessoudani412@gmail.com') {
          seedRooms();
        }
      } catch (error) {
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    if (!user) return;

    const unsubRooms = onSnapshot(collection(db, 'rooms'), (snapshot) => {
      const roomsData = snapshot.docs.map(doc => ({ ...doc.data() } as Room));
      // Sort rooms: numbers first, then letters
      roomsData.sort((a, b) => {
        const aNum = parseInt(a.id);
        const bNum = parseInt(b.id);
        if (isNaN(aNum) && isNaN(bNum)) return a.id.localeCompare(b.id);
        if (isNaN(aNum)) return 1;
        if (isNaN(bNum)) return -1;
        return aNum - bNum;
      });
      setRooms(roomsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'rooms');
    });

    const unsubStays = onSnapshot(collection(db, 'stays'), (snapshot) => {
      setStays(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Stay)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'stays');
    });

    const unsubExpenses = onSnapshot(collection(db, 'expenses'), (snapshot) => {
      setExpenses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'expenses');
    });

    const unsubLogs = onSnapshot(query(collection(db, 'logs'), orderBy('timestamp', 'desc')), (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Log)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'logs');
    });

    return () => {
      unsubRooms();
      unsubStays();
      unsubExpenses();
      unsubLogs();
    };
  }, [user]);

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-gray-50">
        <div className="bg-blue-600 p-4 rounded-2xl mb-4 animate-bounce">
          <Hotel className="w-10 h-10 text-white" />
        </div>
        <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLoginSuccess={(user) => setUser(user)} />;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} user={user} />
      
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {activeSection === 'dashboard' && <Dashboard rooms={rooms} stays={stays} expenses={expenses} />}
          {activeSection === 'rooms' && <RoomsGrid rooms={rooms} onRoomClick={(room) => setSelectedRoom(room)} />}
          {activeSection === 'clients' && <ClientsList stays={stays} />}
          {activeSection === 'expenses' && <Expenses expenses={expenses} />}
          {activeSection === 'history' && <HistoryLogs logs={logs} />}
          {activeSection === 'invoices' && <Invoices stays={stays} rooms={rooms} />}
        </div>
      </main>
      
      {selectedRoom && (
        <RoomDetailsModal 
          room={selectedRoom} 
          onClose={() => setSelectedRoom(null)} 
        />
      )}
      
      <Toaster position="top-right" richColors />
    </div>
  );
}
