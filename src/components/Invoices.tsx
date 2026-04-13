import React from 'react';
import { 
  Receipt, 
  Download, 
  ExternalLink, 
  User, 
  Calendar, 
  CreditCard,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { Stay, Room } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { format } from 'date-fns';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface InvoicesProps {
  stays: Stay[];
  rooms: Room[];
}

export default function Invoices({ stays, rooms }: InvoicesProps) {
  const generatePDF = async (stay: Stay) => {
    const element = document.getElementById(`invoice-${stay.id}`);
    if (!element) return;

    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`invoice-${stay.clientName.replace(/\s+/g, '-').toLowerCase()}.pdf`);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Invoices & Billing</h1>
        <p className="text-gray-500 mt-1">Generate and download invoices for client stays.</p>
      </header>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Client</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Room</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Stay Period</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {stays.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-medium">
                    No stays recorded yet.
                  </td>
                </tr>
              ) : (
                stays.map((stay) => (
                  <tr key={stay.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs">
                          {stay.clientName.charAt(0)}
                        </div>
                        <span className="font-bold text-gray-900">{stay.clientName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-600">Room {stay.roomId}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {format(new Date(stay.checkInDate), 'MMM dd')} - {stay.duration} nights
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">{formatCurrency(stay.totalPrice)}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                        stay.paid ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                      )}>
                        {stay.paid ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => generatePDF(stay)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all flex items-center gap-2 ml-auto font-bold text-sm"
                      >
                        <Download className="w-4 h-4" />
                        PDF
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hidden Invoice Template for PDF Generation */}
      <div className="hidden">
        {stays.map(stay => (
          <div key={`invoice-${stay.id}`} id={`invoice-${stay.id}`} className="p-16 bg-white w-[800px] text-gray-900">
            <div className="flex justify-between items-start mb-16">
              <div>
                <h1 className="text-4xl font-bold text-blue-600 mb-2">LuxeStay Hotel</h1>
                <p className="text-gray-500">123 Hospitality Ave, Suite 100</p>
                <p className="text-gray-500">hotel@luxestay.com | +1 (555) 000-1111</p>
              </div>
              <div className="text-right">
                <h2 className="text-2xl font-bold uppercase tracking-widest text-gray-400 mb-4">Invoice</h2>
                <p className="font-bold">#INV-{stay.id.slice(0, 8).toUpperCase()}</p>
                <p className="text-gray-500">Date: {format(new Date(), 'MMMM dd, yyyy')}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-12 mb-16">
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Bill To</h3>
                <p className="text-xl font-bold">{stay.clientName}</p>
                <p className="text-gray-500">Guest</p>
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Stay Details</h3>
                <p className="font-bold">Room {stay.roomId}</p>
                <p className="text-gray-500">Check-in: {format(new Date(stay.checkInDate), 'MMM dd, yyyy')}</p>
                <p className="text-gray-500">Duration: {stay.duration} Nights</p>
              </div>
            </div>

            <table className="w-full mb-16">
              <thead>
                <tr className="border-b-2 border-gray-100 text-left">
                  <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Description</th>
                  <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Nights</th>
                  <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Rate</th>
                  <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                <tr>
                  <td className="py-6">
                    <p className="font-bold">Room Accommodation</p>
                    <p className="text-sm text-gray-500">Room {stay.roomId} - Standard Rate</p>
                  </td>
                  <td className="py-6 text-center font-medium">{stay.duration}</td>
                  <td className="py-6 text-right font-medium">{formatCurrency(stay.totalPrice / stay.duration)}</td>
                  <td className="py-6 text-right font-bold">{formatCurrency(stay.totalPrice)}</td>
                </tr>
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-64 space-y-4">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatCurrency(stay.totalPrice)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Tax (0%)</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between pt-4 border-t border-gray-100 text-2xl font-bold">
                  <span>Total</span>
                  <span className="text-blue-600">{formatCurrency(stay.totalPrice)}</span>
                </div>
                <div className="mt-8 p-4 bg-gray-50 rounded-xl text-center">
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Status</p>
                  <p className={cn("font-bold", stay.paid ? "text-emerald-600" : "text-amber-600")}>
                    {stay.paid ? 'PAID IN FULL' : 'PAYMENT PENDING'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-32 pt-8 border-t border-gray-100 text-center text-gray-400 text-sm">
              <p>Thank you for choosing LuxeStay Hotel. We hope you enjoyed your stay!</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
