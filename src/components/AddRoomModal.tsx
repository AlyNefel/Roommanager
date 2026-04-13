import React, { useState } from 'react';
import { 
  X, 
  Plus, 
  Bed, 
  DollarSign, 
  Hash,
  Save
} from 'lucide-react';
import { doc, setDoc, serverTimestamp, addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { toast } from 'sonner';
import { handleFirestoreError, OperationType } from '../lib/firestore-utils';

interface AddRoomModalProps {
  onClose: () => void;
}

export default function AddRoomModal({ onClose }: AddRoomModalProps) {
  const [roomId, setRoomId] = useState('');
  const [type, setType] = useState<'single' | 'double' | 'suite'>('single');
  const [price, setPrice] = useState(75);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId) return;
    
    setIsSubmitting(true);
    try {
      const roomRef = doc(db, 'rooms', roomId);
      await setDoc(roomRef, {
        id: roomId,
        type,
        pricePerNight: Number(price),
        status: 'available',
        createdAt: serverTimestamp()
      });

      await addDoc(collection(db, 'logs'), {
        action: 'Room Added',
        details: `New room ${roomId} (${type}) added to the system`,
        timestamp: serverTimestamp(),
      });

      toast.success(`Room ${roomId} added successfully!`);
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `rooms/${roomId}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="relative h-24 bg-blue-600 p-6 flex items-end">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-bold text-white">Add New Room</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Room Number / ID</label>
            <div className="relative">
              <Hash className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                required
                type="text" 
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                placeholder="e.g. 16, E, 101"
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Room Type</label>
            <div className="grid grid-cols-3 gap-2">
              {(['single', 'double', 'suite'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setType(t);
                    if (t === 'single') setPrice(75);
                    if (t === 'double') setPrice(100);
                    if (t === 'suite') setPrice(150);
                  }}
                  className={`py-2 rounded-xl text-sm font-bold capitalize transition-all border ${
                    type === t 
                      ? 'bg-blue-600 text-white border-blue-600' 
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Price per Night</label>
            <div className="relative">
              <DollarSign className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                required
                type="number" 
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-all"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/10 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Room
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
