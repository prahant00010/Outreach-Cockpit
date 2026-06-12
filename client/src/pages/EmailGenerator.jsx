import React, { useState, useEffect } from 'react';
import { Mail, RefreshCw, Send, ShieldAlert } from 'lucide-react';
import { emailService, contactService } from '../services/api';

const EmailGenerator = () => {
  const [contacts, setContacts] = useState([]);
  const [selectedContactId, setSelectedContactId] = useState('');
  
  const [recipientName, setRecipientName] = useState('');
  const [designation, setDesignation] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [serviceOffering, setServiceOffering] = useState('AI Automation Implementation & Development Services');
  const [campaignName, setCampaignName] = useState('Enterprise AI Strategy');

  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const res = await contactService.getAll();
      setContacts(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleContactChange = (e) => {
    const cid = e.target.value;
    setSelectedContactId(cid);
    if (cid === '') {
      setRecipientName('');
      setDesignation('');
      setCompanyName('');
      return;
    }

    const contact = contacts.find((c) => c._id === cid);
    if (contact) {
      setRecipientName(contact.name);
      setDesignation(contact.designation || 'Decision Maker');
      setCompanyName(contact.company?.name || 'Company');
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!recipientName || !companyName) {
      setFeedback({ type: 'error', text: 'Recipient Name and Company Name are required.' });
      return;
    }
    
    setLoading(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await emailService.generate(recipientName, designation, companyName, serviceOffering);
      setEmailSubject(res.data.subject);
      setEmailBody(res.data.body);
      setFeedback({ type: 'success', text: 'AI Email Copy successfully generated!' });
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to generate copy using OpenAI.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!selectedContactId) {
      setFeedback({ type: 'error', text: 'You must link this email to a verified contact record before sending.' });
      return;
    }

    setSending(true);
    setFeedback({ type: '', text: '' });
    try {
      await emailService.send(selectedContactId, campaignName, serviceOffering, emailSubject, emailBody);
      setFeedback({ type: 'success', text: 'Outreach campaign email successfully sent via Brevo!' });
      setEmailSubject('');
      setEmailBody('');
      setSelectedContactId('');
      setRecipientName('');
      setDesignation('');
      setCompanyName('');
    } catch (err) {
      setFeedback({ type: 'error', text: 'Brevo API sending error: ' + (err.response?.data?.message || err.message) });
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6">
      <div className="border-b border-[#24262c] pb-4">
        <h1 className="text-xl font-bold text-gray-100 flex items-center space-x-2">
          <Mail className="w-5 h-5 text-accentBlue" />
          <span>AI Cold Email Copywriter</span>
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Draft personalized outreach copies using OpenAI and send them instantly via Brevo
        </p>
      </div>

      {feedback.text && (
        <div
          className={`p-3 text-xs rounded-lg border flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-950/45 border-emerald-800 text-emerald-300'
              : 'bg-rose-950/45 border-rose-800 text-rose-300'
          }`}
        >
          <span>{feedback.text}</span>
          <button className="font-bold hover:underline" onClick={() => setFeedback({ type: '', text: '' })}>
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form onSubmit={handleGenerate} className="bg-[#16161a] border border-[#24262c] p-6 rounded-xl space-y-5 shadow-sm">
          <h3 className="text-sm font-bold text-gray-200 border-b border-[#24262c]/50 pb-2">Outreach Parameter Config</h3>

          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5">
              Quick Select Directory Contact
            </label>
            <select
              value={selectedContactId}
              onChange={handleContactChange}
              className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-200 focus:outline-none focus:border-accentBlue"
            >
              <option value="">-- Manual Entry --</option>
              {contacts.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.designation}) - {c.company?.name || 'N/A'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Recipient Name *</label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                disabled={selectedContactId !== ''}
                className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-250 focus:outline-none focus:border-accentBlue disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Designation</label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                disabled={selectedContactId !== ''}
                className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-250 focus:outline-none focus:border-accentBlue disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5">Company Name *</label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              disabled={selectedContactId !== ''}
              className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-250 focus:outline-none focus:border-accentBlue disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5">User Service/Product Offering</label>
            <textarea
              rows="2"
              value={serviceOffering}
              onChange={(e) => setServiceOffering(e.target.value)}
              className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs p-3 text-gray-200 focus:outline-none focus:border-accentBlue resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5">Campaign Name</label>
            <input
              type="text"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-200 focus:outline-none focus:border-accentBlue"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accentBlue text-white text-xs font-semibold py-2.5 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Generating Copy...</span>
              </>
            ) : (
              <>
                <Mail className="w-3.5 h-3.5" />
                <span>Generate AI Personalization</span>
              </>
            )}
          </button>
        </form>

        <div className="bg-[#16161a] border border-[#24262c] p-6 rounded-xl space-y-5 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-200 border-b border-[#24262c]/50 pb-2 flex justify-between items-center">
              <span>Interactive Draft Editor</span>
              <span className="text-[10px] text-gray-500 uppercase tracking-wide">Editable preview</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Subject</label>
              <input
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Subject Line"
                className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs px-3 py-2 text-gray-205 focus:outline-none focus:border-accentBlue"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Body Copy</label>
              <textarea
                rows="10"
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="Review and edit the generated body copy..."
                className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg text-xs p-3 text-gray-255 focus:outline-none focus:border-accentBlue font-mono resize-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#24262c]/50">
            {!selectedContactId && (
              <div className="bg-amber-950/20 border border-amber-900/50 p-3 rounded-lg flex items-start space-x-2 mb-4">
                <ShieldAlert className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <p className="text-[10px] text-amber-400">
                  Select a directory contact using the dropdown list first to enable Brevo delivery logs.
                </p>
              </div>
            )}
            <button
              onClick={handleSend}
              disabled={sending || !selectedContactId || !emailSubject || !emailBody}
              className="w-full bg-accentBlue text-white text-xs font-semibold py-2.5 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {sending ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Delivering...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Campaign Email</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default EmailGenerator;
