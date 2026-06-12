import React, { useState, useEffect } from 'react';
import { Users, Search, Mail, Building, RefreshCw } from 'lucide-react';
import { contactService } from '../services/api';

const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const res = await contactService.getAll();
      setContacts(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.designation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.company?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6">
      <div className="flex justify-between items-center border-b border-[#24262c] pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center space-x-2">
            <Users className="w-5 h-5 text-accentBlue" />
            <span>Decision Makers Directory</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">List of all verified decision-makers found via Prospeo</p>
        </div>

        <button
          onClick={fetchContacts}
          disabled={loading}
          className="bg-[#16161a] border border-[#24262c] hover:bg-[#202127] text-xs px-3.5 py-1.5 rounded-lg flex items-center space-x-2 text-gray-300 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Directory</span>
        </button>
      </div>

      <div className="flex items-center bg-[#16161a] border border-[#24262c] px-4 py-3 rounded-lg max-w-md relative">
        <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
        <input
          type="text"
          placeholder="Filter directory..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent text-xs text-gray-200 pl-6 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="w-8 h-8 animate-spin text-accentBlue" />
        </div>
      ) : filteredContacts.length > 0 ? (
        // Responsive wrapper added here: overflow-x-auto
        <div className="bg-[#16161a] border border-[#24262c] rounded-xl overflow-hidden overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-[#24262c] text-xs text-gray-500 bg-[#0e0e11]/40">
                <th className="py-3 px-5 font-bold">Contact Name</th>
                <th className="py-3 px-5 font-bold">Designation</th>
                <th className="py-3 px-5 font-bold">Email Address</th>
                <th className="py-3 px-5 font-bold">Associated Company</th>
                <th className="py-3 px-5 font-bold">Prospeo ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#24262c]/50 text-xs text-gray-300">
              {filteredContacts.map((c) => (
                <tr key={c._id} className="hover:bg-[#1f2026] transition-colors">
                  <td className="py-3 px-5 font-bold text-gray-100">{c.name}</td>
                  <td className="py-3 px-5 text-gray-400">{c.designation || 'Decision Maker'}</td>
                  <td className="py-3 px-5 text-accentBlue font-medium">{c.email}</td>
                  <td className="py-3 px-5 text-gray-200">
                    <div className="flex items-center space-x-1.5">
                      <Building className="w-3.5 h-3.5 text-gray-500" />
                      <span>{c.company?.name || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="py-3 px-5 font-mono text-[10px] text-gray-500">{c.prospeoId || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-[#24262c] rounded-xl text-gray-500 text-xs">
          No records match your filter criteria. Discover contacts via Cockpit.
        </div>
      )}
    </main>
  );
};

export default Contacts;
