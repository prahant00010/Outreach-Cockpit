import React, { useState, useEffect } from 'react';
import { BarChart2, RefreshCw, Mail, CheckCircle, Clock, FileText } from 'lucide-react';
import { trackingService } from '../services/api';

const Tracking = () => {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({
    sent: 0,
    delivered: 0,
    opened: 0,
    pendingFollowup: 0,
  });
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const logRes = await trackingService.getLogs();
      setLogs(logRes.data || []);
      
      const statsRes = await trackingService.getStats();
      setStats(statsRes.data || stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await trackingService.sync();
      await fetchLogs();
    } catch (err) {
      console.error(err);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6">
      <div className="flex justify-between items-center border-b border-[#24262c] pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center space-x-2">
            <BarChart2 className="w-5 h-5 text-accentBlue" />
            <span>Outreach Performance Tracking</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">Real-time status tracking and open rates powered by Eazyreach</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleSync}
            disabled={syncing || logs.length === 0}
            className="bg-[#16161a] border border-[#24262c] hover:bg-[#202127] text-xs px-3.5 py-1.5 rounded-lg flex items-center space-x-2 text-gray-300 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>Sync Eazyreach Statuses</span>
          </button>
          
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="bg-[#16161a] border border-[#24262c] hover:bg-[#202127] text-xs px-3.5 py-1.5 rounded-lg flex items-center space-x-2 text-gray-300 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Logs</span>
          </button>
        </div>
      </div>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#16161a] border border-[#24262c] p-5 rounded-xl shadow-sm space-y-2">
          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Total Emails Sent</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-gray-100">{stats.sent}</span>
            <Mail className="w-5 h-5 text-accentBlue" />
          </div>
        </div>
        <div className="bg-[#16161a] border border-[#24262c] p-5 rounded-xl shadow-sm space-y-2">
          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Successfully Delivered</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-gray-100">{stats.delivered}</span>
            <CheckCircle className="w-5 h-5 text-accentGreen" />
          </div>
        </div>
        <div className="bg-[#16161a] border border-[#24262c] p-5 rounded-xl shadow-sm space-y-2">
          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Recipient Open Count</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-gray-100">{stats.opened}</span>
            <FileText className="w-5 h-5 text-emerald-400" />
          </div>
        </div>
        <div className="bg-[#16161a] border border-[#24262c] p-5 rounded-xl shadow-sm space-y-2">
          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Follow-ups Pending</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-gray-100">{stats.pendingFollowup}</span>
            <Clock className="w-5 h-5 text-accentOrange" />
          </div>
        </div>
      </section>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="w-8 h-8 animate-spin text-accentBlue" />
        </div>
      ) : logs.length > 0 ? (
        // Responsive wrapper added here: overflow-x-auto
        <div className="bg-[#16161a] border border-[#24262c] rounded-xl overflow-hidden overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-[#24262c] text-xs text-gray-500 bg-[#0e0e11]/40">
                <th className="py-3 px-5 font-bold">Recipient</th>
                <th className="py-3 px-5 font-bold">Company</th>
                <th className="py-3 px-5 font-bold">Subject Line</th>
                <th className="py-3 px-5 font-bold">Campaign Name</th>
                <th className="py-3 px-5 font-bold">Delivery Status</th>
                <th className="py-3 px-5 font-bold">Sent Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#24262c]/50 text-xs text-gray-300">
              {logs.map((log) => {
                let badgeColor = 'bg-gray-800 text-gray-400';
                if (log.status === 'opened') badgeColor = 'bg-emerald-950 text-emerald-400 border border-emerald-800/40';
                else if (log.status === 'delivered') badgeColor = 'bg-blue-950 text-blue-400 border border-blue-800/40';
                else if (log.status === 'pending_followup') badgeColor = 'bg-amber-950 text-amber-400 border border-amber-800/40';

                return (
                  <tr key={log._id} className="hover:bg-[#1f2026] transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-gray-200">{log.contact?.name || 'Unknown Recipient'}</div>
                      <div className="text-[10px] text-gray-500">{log.contact?.email || 'N/A'}</div>
                    </td>
                    <td className="py-3.5 px-5 text-gray-400">{log.contact?.company?.name || 'N/A'}</td>
                    <td className="py-3.5 px-5 text-gray-300 font-medium truncate max-w-xs">{log.subject}</td>
                    <td className="py-3.5 px-5 text-gray-400">{log.campaign?.name || 'General Outreach'}</td>
                    <td className="py-3.5 px-5">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${badgeColor}`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-gray-550">{new Date(log.sentAt).toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-[#24262c] rounded-xl text-gray-500 text-xs">
          No records match. Launch email campaigns inside the Cockpit to track.
        </div>
      )}
    </main>
  );
};

export default Tracking;
