import React, { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { setDoc, doc, getDoc } from 'firebase/firestore';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import RoomsGrid from './components/RoomsGrid';
import RoomDetailsModal from './components/RoomDetailsModal';
import Expenses from './components/Expenses';
import HistoryLogs from './components/HistoryLogs';
import Invoices from './components/Invoices';
import { Room, Stay, Expense, Log } from './types';
import { seedRooms } from './lib/seed';
import { Toaster, toast } from 'sonner';
import { Hotel, Loader2 } from 'lucide-react';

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
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      setLoading(false);
      if (user) {
        // Ensure user document exists
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            email: user.email,
            role: user.email === 'aliessoudani412@gmail.com' ? 'admin' : 'user',
            createdAt: serverTimestamp()
          });
        }
        seedRooms();
      }
    });
    return () => unsubscribe();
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
    });

    const unsubStays = onSnapshot(collection(db, 'stays'), (snapshot) => {
      setStays(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Stay)));
    });

    const unsubExpenses = onSnapshot(collection(db, 'expenses'), (snapshot) => {
      setExpenses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense)));
    });

    const unsubLogs = onSnapshot(query(collection(db, 'logs'), orderBy('timestamp', 'desc')), (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Log)));
    });

    return () => {
      unsubRooms();
      unsubStays();
      unsubExpenses();
      unsubLogs();
    };
  }, [user]);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success('Successfully logged in!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to login. Please try again.');
    }
  };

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
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-gray-100 p-10 text-center">
          <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-200">
            <Hotel className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">LuxeStay Manager</h1>
          <p className="text-gray-500 mb-8">Please sign in to manage your hotel operations.</p>
          <button 
            onClick={handleLogin}
            className="w-full bg-white border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50 text-gray-700 font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all duration-300"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
      
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {activeSection === 'dashboard' && <Dashboard rooms={rooms} stays={stays} expenses={expenses} />}
          {activeSection === 'rooms' && <RoomsGrid rooms={rooms} onRoomClick={(room) => setSelectedRoom(room)} />}
          {activeSection === 'clients' && <div className="p-12 text-center text-gray-400">Clients Management (Coming Soon)</div>}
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
