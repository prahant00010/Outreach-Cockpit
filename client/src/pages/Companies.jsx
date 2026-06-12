import React, { useState, useEffect } from 'react';
import { Building, Search, Globe, MapPin, Users, RefreshCw } from 'lucide-react';
import { companyService } from '../services/api';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await companyService.getAll();
      setCompanies(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCompanies = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.industry?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6">
      <div className="flex justify-between items-center border-b border-[#24262c] pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center space-x-2">
            <Building className="w-5 h-5 text-accentBlue" />
            <span>Discovered Companies Directory</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">List of all historical accounts synchronized from Ocean.io</p>
        </div>
        
        <button
          onClick={fetchCompanies}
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
          placeholder="Filter directory by company name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent text-xs text-gray-200 pl-6 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="w-8 h-8 animate-spin text-accentBlue" />
        </div>
      ) : filteredCompanies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCompanies.map((c) => (
            <div key={c._id} className="bg-[#16161a] border border-[#24262c] p-5 rounded-xl space-y-4 shadow-sm hover:border-accentBlue transition-colors">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-gray-100">{c.name}</h3>
                  <span className="text-[10px] uppercase font-bold text-accentBlue bg-[#1c2230] px-2 py-0.5 rounded">
                    {c.industry || 'General'}
                  </span>
                </div>
                <Building className="w-6 h-6 text-gray-600" />
              </div>

              <div className="space-y-2 text-xs text-gray-400 pt-2 border-t border-[#24262c]/50">
                <div className="flex items-center space-x-2">
                  <Globe className="w-3.5 h-3.5 text-gray-500" />
                  <a href={`https://${c.website}`} target="_blank" rel="noopener noreferrer" className="hover:underline text-accentBlue font-medium">
                    {c.website}
                  </a>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-3.5 h-3.5 text-gray-500" />
                  <span>{c.location || 'Unknown location'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-3.5 h-3.5 text-gray-500" />
                  <span>{c.employeeCount ? `${c.employeeCount.toLocaleString()} employees` : 'N/A employees'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-[#24262c] rounded-xl text-gray-500 text-xs">
          No records match your filter. Start discovering companies inside the Cockpit.
        </div>
      )}
    </main>
  );
};

export default Companies;
