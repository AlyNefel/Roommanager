export interface Room {
  id: string;
  status: 'available' | 'occupied' | 'cleaning' | 'maintenance';
  type: 'single' | 'double' | 'suite';
  pricePerNight: number;
  currentStayId?: string;
}

export interface Stay {
  id: string;
  roomId: string;
  clientName: string;
  clientIdImage?: string;
  checkInDate: string;
  checkOutDate?: string;
  duration: number;
  totalPrice: number;
  status: 'active' | 'completed' | 'cancelled';
  paid: boolean;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
}

export interface Log {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  userId: string;
}
