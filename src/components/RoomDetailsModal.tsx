import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  User, 
  CreditCard, 
  Clock, 
  Camera,
  Save,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { Room, Stay } from '../types';
import { cn, formatCurrency } from '../lib/utils';
import { addDoc, collection, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { toast } from 'sonner';
import { handleFirestoreError, OperationType } from '../lib/firestore-utils';

interface RoomDetailsModalProps {
  room: Room;
  onClose: () => void;
}

export default function RoomDetailsModal({ room, onClose }: RoomDetailsModalProps) {
  const [isAssigning, setIsAssigning] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientIdImage, setClientIdImage] = useState('');
  const [duration, setDuration] = useState(1);
  const [paid, setPaid] = useState(false);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const stayData = {
        roomId: room.id,
        clientName,
        clientIdImage,
        duration: Number(duration),
        totalPrice: room.pricePerNight * Number(duration),
        checkInDate: new Date().toISOString(),
        status: 'active',
        paid,
      };

      const stayRef = await addDoc(collection(db, 'stays'), stayData);
      
      await updateDoc(doc(db, 'rooms', room.id), {
        status: 'occupied',
        currentStayId: stayRef.id
      });

      await addDoc(collection(db, 'logs'), {
        action: 'Room Assigned',
        details: `Room ${room.id} assigned to ${clientName} for ${duration} nights`,
        timestamp: serverTimestamp(),
      });

      toast.success(`Room ${room.id} assigned successfully!`);
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `stays/rooms/${room.id}`);
    }
  };

  const handleCheckout = async () => {
    try {
      if (!room.currentStayId) return;

      await updateDoc(doc(db, 'stays', room.currentStayId), {
        status: 'completed',
        checkOutDate: new Date().toISOString()
      });

      await updateDoc(doc(db, 'rooms', room.id), {
        status: 'cleaning',
        currentStayId: null
      });

      await addDoc(collection(db, 'logs'), {
        action: 'Checkout',
        details: `Client checked out from Room ${room.id}`,
        timestamp: serverTimestamp(),
      });

      toast.success(`Checkout completed for Room ${room.id}. Status set to Cleaning.`);
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `stays/rooms/${room.id}/checkout`);
    }
  };

  const handleStatusChange = async (newStatus: Room['status']) => {
    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        status: newStatus
      });
      toast.success(`Room ${room.id} status updated to ${newStatus}`);
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="relative h-32 bg-blue-600 p-8 flex items-end justify-between">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-3xl font-bold text-white">Room {room.id}</h2>
            <p className="text-blue-100 font-medium uppercase tracking-widest text-sm">{room.type} Suite</p>
          </div>
          <div className="bg-white/20 px-4 py-2 rounded-xl backdrop-blur-md text-white font-bold">
            {formatCurrency(room.pricePerNight)} / night
          </div>
        </div>

        <div className="p-8">
          {!isAssigning ? (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Current Status</p>
                  <p className="text-lg font-bold capitalize">{room.status}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Room Type</p>
                  <p className="text-lg font-bold capitalize">{room.type}</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-bold text-gray-900">Quick Actions</h4>
                <div className="grid grid-cols-2 gap-3">
                  {room.status === 'available' && (
                    <button 
                      onClick={() => setIsAssigning(true)}
                      className="flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/10"
                    >
                      <User className="w-5 h-5" />
                      Assign Client
                    </button>
                  )}
                  {room.status === 'occupied' && (
                    <button 
                      onClick={handleCheckout}
                      className="flex items-center justify-center gap-2 bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-900/10"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      Checkout
                    </button>
                  )}
                  {room.status === 'cleaning' && (
                    <button 
                      onClick={() => handleStatusChange('available')}
                      className="flex items-center justify-center gap-2 bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-900/10"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      Mark as Ready
                    </button>
                  )}
                  <button 
                    onClick={() => handleStatusChange('maintenance')}
                    className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                  >
                    <Clock className="w-5 h-5" />
                    Maintenance
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAssign} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Client Full Name</label>
                  <div className="relative">
                    <User className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      required
                      type="text" 
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Client ID Image URL (Cloudinary)</label>
                  <div className="relative">
                    <Camera className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="url" 
                      value={clientIdImage}
                      onChange={(e) => setClientIdImage(e.target.value)}
                      placeholder="https://res.cloudinary.com/..."
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Stay Duration (Nights)</label>
                    <div className="relative">
                      <Calendar className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input 
                        required
                        type="number" 
                        min="1"
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value))}
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Total Price</label>
                    <div className="relative">
                      <CreditCard className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <div className="w-full pl-12 pr-4 py-4 bg-gray-100 border border-gray-200 rounded-2xl font-bold text-gray-700">
                        {formatCurrency(room.pricePerNight * duration)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                  <input 
                    type="checkbox" 
                    id="paid"
                    checked={paid}
                    onChange={(e) => setPaid(e.target.checked)}
                    className="w-5 h-5 rounded border-blue-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label htmlFor="paid" className="text-sm font-bold text-blue-900">Payment received upfront</label>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAssigning(false)}
                  className="flex-1 py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/10 flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  Confirm Stay
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
