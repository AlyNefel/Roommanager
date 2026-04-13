import React from 'react';
import { 
  History, 
  Activity, 
  User, 
  Clock, 
  Info,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Log } from '../types';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

interface HistoryLogsProps {
  logs: Log[];
}

export default function HistoryLogs({ logs }: HistoryLogsProps) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">System Activity Logs</h1>
        <p className="text-gray-500 mt-1">Audit trail of all changes and assignments in the system.</p>
      </header>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3">
          <Activity className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold text-gray-900">Recent Activity</h3>
        </div>
        
        <div className="divide-y divide-gray-50">
          {logs.length === 0 ? (
            <div className="p-12 text-center text-gray-400 font-medium">
              No activity logs found.
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="p-6 hover:bg-gray-50/50 transition-colors flex items-start gap-4">
                <div className={cn(
                  "p-2.5 rounded-xl shrink-0",
                  log.action.includes('Assigned') ? "bg-blue-50 text-blue-600" :
                  log.action.includes('Checkout') ? "bg-emerald-50 text-emerald-600" :
                  log.action.includes('Expense') ? "bg-rose-50 text-rose-600" : "bg-gray-50 text-gray-600"
                )}>
                  {log.action.includes('Assigned') ? <User className="w-5 h-5" /> :
                   log.action.includes('Checkout') ? <CheckCircle2 className="w-5 h-5" /> :
                   log.action.includes('Expense') ? <AlertCircle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <h4 className="font-bold text-gray-900 truncate">{log.action}</h4>
                    <span className="text-xs font-medium text-gray-400 flex items-center gap-1 whitespace-nowrap">
                      <Clock className="w-3 h-3" />
                      {log.timestamp ? format(new Date((log.timestamp as any).toDate()), 'MMM dd, HH:mm') : 'Just now'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{log.details}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
