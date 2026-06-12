import React, { useState, useEffect } from 'react';
import { Search, Mail, Send, RefreshCw, CheckCircle, Clock, FileText, User, Users, Building, ShieldAlert } from 'lucide-react';
import { companyService, contactService, emailService, trackingService } from '../services/api';

const Dashboard = () => {
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [employeeCount, setEmployeeCount] = useState('');

  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({
    sent: 0,
    delivered: 0,
    opened: 0,
    pendingFollowup: 0,
    staleContacts: 0,
    missingEmails: 0,
    missingPhones: 0,
    totalContacts: 0
  });

  const [serviceOffering, setServiceOffering] = useState('Custom Software Development & Cloud Migration Services');
  const [campaignName, setCampaignName] = useState('Q3 Enterprise Outreach');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [syncingStats, setSyncingStats] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoadingCompanies(true);
      const compRes = await companyService.getAll();
      setCompanies(compRes.data || []);
      
      const logRes = await trackingService.getLogs();
      setLogs(logRes.data || []);
      
      const statsRes = await trackingService.getStats();
      setStats(statsRes.data || stats);
    } catch (err) {
      console.error(err);
      showFeedback('error', 'Failed to retrieve initial dashboard data.');
    } finally {
      setLoadingCompanies(false);
    }
  };

  const handleSearchCompanies = async (e) => {
    e.preventDefault();
    setLoadingCompanies(true);
    showFeedback('', '');
    try {
      const res = await companyService.search(industry, location, employeeCount);
      setCompanies(res.data || []);
      if (res.data?.length === 0) {
        showFeedback('info', 'No companies found matching the filter.');
      } else {
        showFeedback('success', `Found ${res.data.length} companies matching criteria.`);
      }
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Error discovering companies.');
    } finally {
      setLoadingCompanies(false);
    }
  };

  const handleSelectCompany = async (company) => {
    setSelectedCompany(company);
    setSelectedContact(null);
    setEmailSubject('');
    setEmailBody('');
    setLoadingContacts(true);
    try {
      const res = await contactService.getByCompany(company._id);
      setContacts(res.data || []);
    } catch (err) {
      showFeedback('error', 'Error fetching contacts from Prospeo.');
    } finally {
      setLoadingContacts(false);
    }
  };

  const handleSelectContact = (contact) => {
    setSelectedContact(contact);
    setEmailSubject('');
    setEmailBody('');
  };

  const handleGenerateEmail = async () => {
    if (!selectedContact) {
      showFeedback('error', 'Please select a contact decision-maker first.');
      return;
    }
    setLoadingEmail(true);
    showFeedback('', '');
    try {
      const res = await emailService.generate(
        selectedContact.name,
        selectedContact.designation,
        selectedCompany.name,
        serviceOffering
      );
      setEmailSubject(res.data.subject);
      setEmailBody(res.data.body);
      showFeedback('success', 'AI Email generated successfully!');
    } catch (err) {
      showFeedback('error', 'Failed to generate email using OpenAI.');
    } finally {
      setLoadingEmail(false);
    }
  };

  const handleSendEmail = async () => {
    if (!selectedContact || !emailSubject || !emailBody) {
      showFeedback('error', 'Select a contact and generate email copy before sending.');
      return;
    }
    setSendingEmail(true);
    showFeedback('', '');
    try {
      await emailService.send(
        selectedContact._id,
        campaignName,
        serviceOffering,
        emailSubject,
        emailBody
      );
      showFeedback('success', `Outreach email sent successfully to ${selectedContact.email}!`);
      setSelectedContact(null);
      setEmailSubject('');
      setEmailBody('');
      
      const logRes = await trackingService.getLogs();
      setLogs(logRes.data || []);
      
      const statsRes = await trackingService.getStats();
      setStats(statsRes.data || stats);
    } catch (err) {
      showFeedback('error', 'Brevo API sending error: ' + (err.response?.data?.message || err.message));
    } finally {
      setSendingEmail(false);
    }
  };

  const handleSyncTracking = async () => {
    setSyncingStats(true);
    showFeedback('', '');
    try {
      const res = await trackingService.sync();
      showFeedback('success', res.message || 'Eazyreach tracking status synced!');
      
      const logRes = await trackingService.getLogs();
      setLogs(logRes.data || []);
      
      const statsRes = await trackingService.getStats();
      setStats(statsRes.data || stats);
    } catch (err) {
      showFeedback('error', 'Failed to synchronize with Eazyreach.');
    } finally {
      setSyncingStats(false);
    }
  };

  const showFeedback = (type, text) => {
    setFeedbackMsg({ type, text });
  };

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6 md:space-y-8">
      {feedbackMsg.text && (
        <div
          className={`px-4 py-3 rounded-lg flex items-center justify-between border ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-950/45 border-emerald-800 text-emerald-300'
              : feedbackMsg.type === 'error'
              ? 'bg-rose-950/45 border-rose-800 text-rose-300'
              : 'bg-indigo-950/45 border-indigo-800 text-indigo-300'
          }`}
        >
          <span className="text-xs">{feedbackMsg.text}</span>
          <button className="text-xs font-bold hover:underline ml-4" onClick={() => showFeedback('', '')}>
            Close
          </button>
        </div>
      )}

      {/* Top Section: Statistics Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-[#16161a] border border-[#24262c] p-5 rounded-xl shadow-md">
          <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">Total Emails Sent</span>
          <div className="flex items-center justify-between mt-2.5">
            <span className="text-2xl font-extrabold text-gray-100">{stats.sent}</span>
            <div className="p-2 bg-[#0084ff]/10 rounded-lg">
              <Mail className="w-5 h-5 text-accentBlue" />
            </div>
          </div>
        </div>
        <div className="bg-[#16161a] border border-[#24262c] p-5 rounded-xl shadow-md">
          <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">Successfully Delivered</span>
          <div className="flex items-center justify-between mt-2.5">
            <span className="text-2xl font-extrabold text-gray-100">{stats.delivered}</span>
            <div className="p-2 bg-[#10b981]/10 rounded-lg">
              <CheckCircle className="w-5 h-5 text-accentGreen" />
            </div>
          </div>
        </div>
        <div className="bg-[#16161a] border border-[#24262c] p-5 rounded-xl shadow-md">
          <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">Email Open Count</span>
          <div className="flex items-center justify-between mt-2.5">
            <span className="text-2xl font-extrabold text-gray-100">{stats.opened}</span>
            <div className="p-2 bg-emerald-500/10 rounded-lg">
              <FileText className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
        </div>
        <div className="bg-[#16161a] border border-[#24262c] p-5 rounded-xl shadow-md">
          <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">Follow-up Pending</span>
          <div className="flex items-center justify-between mt-2.5">
            <span className="text-2xl font-extrabold text-gray-100">{stats.pendingFollowup}</span>
            <div className="p-2 bg-[#ff9500]/10 rounded-lg">
              <Clock className="w-5 h-5 text-accentOrange" />
            </div>
          </div>
        </div>
      </section>

      {/* Middle Section: Company Discovery */}
      <section className="bg-[#16161a] border border-[#24262c] rounded-xl p-4 md:p-6 shadow-md">
        <div className="flex justify-between items-center mb-6 border-b border-[#24262c]/50 pb-4">
          <div className="flex items-center space-x-2">
            <Building className="w-5 h-5 text-accentBlue" />
            <h2 className="text-base font-bold text-gray-100">Company Discovery Cockpit</h2>
          </div>
          <span className="text-xs text-gray-500">Ocean.io API</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <form onSubmit={handleSearchCompanies} className="space-y-4 lg:border-r lg:border-[#24262c]/50 lg:pr-6">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Industry</label>
              <input
                type="text"
                placeholder="e.g. Fintech, SaaS, AI"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-205 focus:outline-none focus:border-accentBlue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Location</label>
              <input
                type="text"
                placeholder="e.g. San Francisco, NY"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-205 focus:outline-none focus:border-accentBlue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Employee Count</label>
              <input
                type="number"
                placeholder="e.g. 500"
                value={employeeCount}
                onChange={(e) => setEmployeeCount(e.target.value)}
                className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-205 focus:outline-none focus:border-accentBlue"
              />
            </div>
            <button
              type="submit"
              disabled={loadingCompanies}
              className="w-full bg-accentBlue text-white text-xs font-semibold py-2.5 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center justify-center space-x-1.5"
            >
              {loadingCompanies ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  <span>Discover Companies</span>
                </>
              )}
            </button>
          </form>

          {/* Right Table Container (Responsive scroll) */}
          <div className="lg:col-span-3 overflow-x-auto min-w-0">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[#24262c] text-xs text-gray-500">
                  <th className="py-2.5 font-bold">Company Name</th>
                  <th className="py-2.5 font-bold">Website</th>
                  <th className="py-2.5 font-bold">Industry</th>
                  <th className="py-2.5 font-bold">Location</th>
                  <th className="py-2.5 font-bold text-right">Employees</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24262c]/50 text-xs text-gray-300">
                {companies.length > 0 ? (
                  companies.map((comp) => {
                    const isSelected = selectedCompany?._id === comp._id;
                    return (
                      <tr
                        key={comp._id}
                        onClick={() => handleSelectCompany(comp)}
                        className={`hover:bg-[#1f2026] cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#20222a] border-l-2 border-accentBlue' : ''
                        }`}
                      >
                        <td className="py-3 font-semibold text-gray-205 pl-2">{comp.name}</td>
                        <td className="py-3 text-accentBlue hover:underline">
                          <a href={`https://${comp.website}`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                            {comp.website}
                          </a>
                        </td>
                        <td className="py-3 text-gray-400">{comp.industry || 'N/A'}</td>
                        <td className="py-3 text-gray-400">{comp.location || 'N/A'}</td>
                        <td className="py-3 text-right text-gray-205 pr-2">
                          {comp.employeeCount ? comp.employeeCount.toLocaleString() : 'N/A'}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-gray-500 text-xs">
                      No companies discovered yet. Modify filters and click Search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Bottom Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel 1: Contact Discovery */}
        <div className="bg-[#16161a] border border-[#24262c] rounded-xl p-5 shadow-md flex flex-col h-[540px]">
          <div className="flex justify-between items-center border-b border-[#24262c]/50 pb-3 mb-4">
            <div className="flex items-center space-x-2">
              <Users className="w-4.5 h-4.5 text-accentBlue" />
              <h3 className="text-sm font-bold text-gray-100">Decision Makers</h3>
            </div>
            <span className="text-[10px] text-gray-500">Prospeo API</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {selectedCompany ? (
              loadingContacts ? (
                <div className="flex flex-col items-center justify-center h-full text-xs text-gray-500 space-y-2">
                  <RefreshCw className="w-6 h-6 animate-spin text-accentBlue" />
                  <span>Fetching decision-makers...</span>
                </div>
              ) : contacts.length > 0 ? (
                contacts.map((con) => {
                  const isSelected = selectedContact?._id === con._id;
                  return (
                    <div
                      key={con._id}
                      onClick={() => handleSelectContact(con)}
                      className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-[#1c2230] border-accentBlue shadow-md'
                          : 'bg-[#0e0e11] border-[#24262c] hover:border-gray-600'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-bold text-gray-100">{con.name}</h4>
                        <span className="text-[10px] bg-[#1e2026] text-accentBlue font-medium px-2 py-0.5 rounded">
                          Found
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1">{con.designation}</p>
                      <p className="text-[11px] text-accentBlue mt-1.5">{con.email}</p>
                    </div>
                  );
                })
              ) : (
                <div className="flex items-center justify-center h-full text-xs text-gray-500 text-center">
                  No contacts found in Prospeo for {selectedCompany.name}.
                </div>
              )
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-gray-500 text-center">
                Select a company from the discovery dashboard above to retrieve verified contacts.
              </div>
            )}
          </div>
        </div>

        {/* Panel 2: Email Generator */}
        <div className="bg-[#16161a] border border-[#24262c] rounded-xl p-5 shadow-md flex flex-col h-[540px]">
          <div className="flex justify-between items-center border-b border-[#24262c]/50 pb-3 mb-4">
            <div className="flex items-center space-x-2">
              <Mail className="w-4.5 h-4.5 text-accentBlue" />
              <h3 className="text-sm font-bold text-gray-100">AI Cold Outreach Engine</h3>
            </div>
            <span className="text-[10px] text-gray-500">OpenAI & Brevo</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {selectedContact ? (
              <div className="bg-[#1c2230]/40 border border-[#24262c] p-3 rounded-lg text-[11px] space-y-1">
                <div>
                  <span className="text-gray-500">Recipient:</span>{' '}
                  <span className="font-bold text-gray-202">{selectedContact.name} ({selectedContact.designation})</span>
                </div>
                <div>
                  <span className="text-gray-550">Company:</span>{' '}
                  <span className="font-semibold text-gray-300">{selectedCompany.name}</span>
                </div>
              </div>
            ) : (
              <div className="bg-amber-950/20 border border-amber-900/50 p-3 rounded-lg flex items-start space-x-2">
                <ShieldAlert className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <p className="text-[11px] text-amber-400">
                  Select a decision maker contact from the left list to begin writing or generating.
                </p>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">
                  Service/Product Offering
                </label>
                <input
                  type="text"
                  value={serviceOffering}
                  onChange={(e) => setServiceOffering(e.target.value)}
                  className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-202 focus:outline-none focus:border-accentBlue"
                />
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">
                    Campaign Name
                  </label>
                  <input
                    type="text"
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-202 focus:outline-none focus:border-accentBlue"
                  />
                </div>
                <button
                  onClick={handleGenerateEmail}
                  disabled={loadingEmail || !selectedContact}
                  className="w-full bg-indigo-900/60 hover:bg-indigo-850 text-indigo-200 border border-indigo-700/50 text-xs font-semibold py-2 rounded-lg disabled:opacity-50 transition-colors flex items-center justify-center space-x-1.5"
                >
                  {loadingEmail ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Mail className="w-3.5 h-3.5" />
                  )}
                  <span>Generate Draft Copy</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">
                  Subject Line
                </label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Subject Line"
                  className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-202 focus:outline-none focus:border-accentBlue"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">
                  Email Copy (Markdown / Text)
                </label>
                <textarea
                  rows="8"
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  placeholder="Generate or paste copy here."
                  className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs p-3 text-gray-250 focus:outline-none focus:border-accentBlue font-mono resize-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#24262c]/50">
            <button
              onClick={handleSendEmail}
              disabled={sendingEmail || !selectedContact || !emailSubject || !emailBody}
              className="w-full bg-accentBlue text-white text-xs font-semibold py-2.5 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center justify-center space-x-1.5"
            >
              {sendingEmail ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>Send Outreach via Brevo</span>
            </button>
          </div>
        </div>

        {/* Panel 3: Eazyreach Tracking */}
        <div className="bg-[#16161a] border border-[#24262c] rounded-xl p-5 shadow-md flex flex-col h-[540px]">
          <div className="flex justify-between items-center border-b border-[#24262c]/50 pb-3 mb-4">
            <div className="flex items-center space-x-2">
              <RefreshCw className="w-4.5 h-4.5 text-accentBlue" />
              <h3 className="text-sm font-bold text-gray-100">Sync & Outreach History</h3>
            </div>
            <button
              onClick={handleSyncTracking}
              disabled={syncingStats || logs.length === 0}
              className="bg-[#18191e] border border-[#24262c] hover:bg-[#202127] text-gray-300 text-[10px] font-bold py-1 px-2.5 rounded flex items-center space-x-1 disabled:opacity-50"
            >
              <RefreshCw className={`w-2.5 h-2.5 ${syncingStats ? 'animate-spin' : ''}`} />
              <span>Sync Eazyreach</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
            {logs.length > 0 ? (
              logs.map((log) => {
                let badgeColor = 'bg-gray-800 text-gray-400';
                if (log.status === 'opened') badgeColor = 'bg-emerald-950 text-emerald-400 border border-emerald-800/40';
                else if (log.status === 'delivered') badgeColor = 'bg-blue-950 text-blue-400 border border-blue-800/40';
                else if (log.status === 'pending_followup') badgeColor = 'bg-amber-950 text-amber-400 border border-amber-800/40';
                
                return (
                  <div key={log._id} className="bg-[#0e0e11] border border-[#24262c] p-3.5 rounded-lg text-xs space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-gray-200">{log.contact?.name || 'Unknown Recipient'}</h4>
                        <p className="text-[10px] text-gray-500">{log.contact?.company?.name || 'No Company'}</p>
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${badgeColor}`}>
                        {log.status}
                      </span>
                    </div>

                    <div className="border-t border-[#24262c]/50 pt-2 text-[11px] text-gray-400">
                      <div className="line-clamp-1"><span className="text-gray-500 font-medium">Subj:</span> {log.subject}</div>
                    </div>
                    
                    <div className="flex justify-between items-center text-[10px] text-gray-500 pt-1">
                      <span>Campaign: {log.campaign?.name || 'N/A'}</span>
                      <span>{new Date(log.sentAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-gray-500 text-center">
                No outbound outreach campaigns found. Send an email to populate.
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Dashboard;
