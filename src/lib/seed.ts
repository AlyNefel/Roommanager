import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  writeBatch 
} from 'firebase/firestore';
import { db } from '../firebase';
import { Room } from '../types';
import { handleFirestoreError, OperationType } from './firestore-utils';

const ROOM_IDS = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15',
  'A', 'B', 'C', 'D'
];

export async function seedRooms() {
  try {
    const roomsRef = collection(db, 'rooms');
    const snapshot = await getDocs(roomsRef);
    
    if (snapshot.empty) {
      console.log('Seeding rooms...');
      const batch = writeBatch(db);
      
      ROOM_IDS.forEach(id => {
        const roomDoc = doc(roomsRef, id);
        const roomData: Room = {
          id,
          status: 'available',
          type: id.match(/[A-D]/) ? 'suite' : (parseInt(id) > 10 ? 'double' : 'single'),
          pricePerNight: id.match(/[A-D]/) ? 150 : (parseInt(id) > 10 ? 100 : 75),
        };
        batch.set(roomDoc, roomData);
      });
      
      await batch.commit();
      console.log('Rooms seeded successfully');
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'rooms');
  }
}
