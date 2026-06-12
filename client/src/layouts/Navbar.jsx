import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Mail, UserPlus, BarChart2, Bell, Settings, HelpCircle, PhoneCall, X, Key, Info, CheckCircle, AlertCircle, PhoneOff, Menu } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  // Navigation Links
  const primaryNav = [
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Companies', path: '/companies', icon: Search },
    { name: 'Contacts', path: '/contacts', icon: UserPlus },
    { name: 'AI Writer', path: '/email-generator', icon: Mail },
    { name: 'Outreach Tracking', path: '/tracking', icon: BarChart2 },
  ];

  // Interactive UI States
  const [showSettings, setShowSettings] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showDialer, setShowDialer] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search input state
  const [searchQuery, setSearchQuery] = useState('');

  // Dialer input states
  const [phoneNumber, setPhoneNumber] = useState('');
  const [callStatus, setCallStatus] = useState(''); // '', 'calling', 'connected', 'ended'
  const [callTimer, setCallTimer] = useState(0);

  // Settings State (Keys mapped from localStorage)
  const [keys, setKeys] = useState({
    OCEAN_API_KEY: '',
    PROSPEO_API_KEY: '',
    OPENAI_API_KEY: '',
    BREVO_API_KEY: '',
    EAZYREACH_API_KEY: '',
  });

  // Load keys on mount
  useEffect(() => {
    setKeys({
      OCEAN_API_KEY: localStorage.getItem('OCEAN_API_KEY') || '',
      PROSPEO_API_KEY: localStorage.getItem('PROSPEO_API_KEY') || '',
      OPENAI_API_KEY: localStorage.getItem('OPENAI_API_KEY') || '',
      BREVO_API_KEY: localStorage.getItem('BREVO_API_KEY') || '',
      EAZYREACH_API_KEY: localStorage.getItem('EAZYREACH_API_KEY') || '',
    });
  }, [showSettings]);

  // Notifications State
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'Alexandr Wang opened your Q3 cold email.', time: '2 mins ago', unread: true },
    { id: 2, text: 'Tuomas Artman (CTO, Linear) has been successfully delivered.', time: '1 hour ago', unread: true },
    { id: 3, text: 'Follow-up pending for Retool Campaign (David Hsu).', time: '4 hours ago', unread: false },
    { id: 4, text: 'Ocean.io sync completed: 8 new accounts fetched.', time: '1 day ago', unread: false }
  ]);

  const unreadCount = notifications.filter(n => n.unread).length;

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
  };

  const clearNotification = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const handleSaveKeys = (e) => {
    e.preventDefault();
    Object.entries(keys).forEach(([key, val]) => {
      localStorage.setItem(key, val.trim());
    });
    setShowSettings(false);
    alert('API Credentials successfully saved! Request interceptors will now inject these headers.');
    window.location.reload();
  };

  // Call simulator trigger
  const handleDial = (e) => {
    e.preventDefault();
    if (!phoneNumber) return;
    setCallStatus('calling');
    setCallTimer(0);
    
    setTimeout(() => {
      setCallStatus('connected');
    }, 1500);
  };

  useEffect(() => {
    let interval = null;
    if (callStatus === 'connected') {
      interval = setInterval(() => {
        setCallTimer(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [callStatus]);

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const endCall = () => {
    setCallStatus('ended');
    setTimeout(() => {
      setCallStatus('');
      setPhoneNumber('');
    }, 1000);
  };

  return (
    <header className="w-full bg-[#0d0e12] border-b border-[#24262c] text-sm relative z-50">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center space-x-3 lg:space-x-6">
          {/* Mobile Hamburguer Menu Trigger */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-gray-400 hover:text-gray-205 p-1 rounded-lg focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <div className="flex items-center space-x-2 bg-gradient-to-r from-accentBlue to-indigo-500 text-white font-bold p-1.5 rounded-lg">
            <span className="text-lg leading-none tracking-wider">A</span>
          </div>
          <span className="font-semibold text-gray-100 tracking-tight hidden sm:inline">Outreach Pipeline</span>
          
          {/* Desktop Links (Hidden on Mobile/Tablet) */}
          <nav className="hidden lg:flex space-x-1 pl-4">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg transition-colors ${
                    isActive
                      ? 'text-accentBlue bg-[#16171b] font-medium'
                      : 'text-gray-400 hover:text-gray-202 hover:bg-[#16171b]/50'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Responsive Search Bar (Text hidden on mobile) */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#16171b] border border-[#24262c] text-xs text-gray-200 pl-7 pr-3 py-1.5 rounded-lg focus:outline-none focus:border-accentBlue w-20 xs:w-28 sm:w-44 md:w-52 transition-all"
            />
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2.5" />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-gray-500 hover:text-gray-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Call Dialer Trigger */}
          <button 
            onClick={() => setShowDialer(!showDialer)}
            className={`p-1.5 rounded-lg transition-colors ${showDialer ? 'text-accentBlue bg-[#16171b]' : 'text-gray-400 hover:text-gray-200 hover:bg-[#16171b]/50'}`}
          >
            <PhoneCall className="w-4 h-4" />
          </button>

          {/* Help Documentation Trigger (Hidden on very small devices) */}
          <button 
            onClick={() => setShowHelp(!showHelp)}
            className={`hidden xs:block p-1.5 rounded-lg transition-colors ${showHelp ? 'text-accentBlue bg-[#16171b]' : 'text-gray-400 hover:text-gray-200 hover:bg-[#16171b]/50'}`}
          >
            <HelpCircle className="w-4.5 h-4.5" />
          </button>

          {/* Notifications Center Trigger */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-1.5 rounded-lg transition-colors relative ${showNotifications ? 'text-accentBlue bg-[#16171b]' : 'text-gray-400 hover:text-gray-200 hover:bg-[#16171b]/50'}`}
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-accentOrange rounded-full border border-[#0d0e12]" />
              )}
            </button>

            {/* Notifications Dropdown Card (Responsive width) */}
            {showNotifications && (
              <div className="absolute right-0 mt-2.5 w-[280px] sm:w-[380px] bg-[#16161a] border border-[#24262c] rounded-xl shadow-2xl p-4 sm:p-5 text-xs space-y-3">
                <div className="flex justify-between items-center border-b border-[#24262c]/50 pb-2">
                  <span className="font-bold text-gray-200">Outreach Alerts ({unreadCount})</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="text-[10px] text-accentBlue hover:underline">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {notifications.length > 0 ? (
                    notifications.map(n => (
                      <div key={n.id} className={`p-2 rounded-lg border flex justify-between gap-2 transition-all ${n.unread ? 'bg-[#1c2230]/40 border-accentBlue/30' : 'bg-[#0e0e11] border-[#24262c]'}`}>
                        <div className="space-y-1">
                          <p className="text-gray-200 text-[11px] leading-tight">{n.text}</p>
                          <span className="text-[9px] text-gray-500 block">{n.time}</span>
                        </div>
                        <button onClick={() => clearNotification(n.id)} className="text-gray-500 hover:text-gray-300 self-start">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-center py-6 text-gray-500">No recent alerts.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Settings Credentials Trigger */}
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`p-1.5 rounded-lg transition-colors ${showSettings ? 'text-accentBlue bg-[#16171b]' : 'text-gray-400 hover:text-gray-200 hover:bg-[#16171b]/50'}`}
          >
            <Settings className="w-4.5 h-4.5" />
          </button>
          
          <div className="w-7 h-7 bg-gradient-to-tr from-accentBlue to-purple-600 rounded-full flex items-center justify-center text-xs font-bold text-white border border-[#24262c] cursor-pointer">
            PM
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel (Absolute Dropdown) */}
      {mobileMenuOpen && (
        <div className="lg:hidden w-full bg-[#111217] border-t border-[#24262c]/60 absolute top-14 left-0 py-3 px-4 shadow-xl space-y-1">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'text-accentBlue bg-[#16171b] font-medium'
                    : 'text-gray-400 hover:text-gray-202 hover:bg-[#16171b]/50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* MODAL 1: Settings API Credentials Panel (Responsive width) */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#16161a] border border-[#24262c] p-5 sm:p-8 rounded-2xl w-full max-w-[600px] max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[#24262c]/50 pb-3">
              <div className="flex items-center space-x-2">
                <Key className="w-5 h-5 text-accentBlue" />
                <h3 className="font-bold text-gray-100 text-sm">Dashboard Integration Keys</h3>
              </div>
              <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-gray-200">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            
            <form onSubmit={handleSaveKeys} className="space-y-3 text-xs">
              <p className="text-gray-400 text-[11px]">
                Entering your credentials here will save them in your local browser storage. The Axios network client will automatically inject them.
              </p>
              
              <div className="space-y-2.5">
                <div>
                  <label className="block text-gray-500 mb-1">Ocean.io API Key</label>
                  <input
                    type="password"
                    value={keys.OCEAN_API_KEY}
                    onChange={(e) => setKeys({ ...keys, OCEAN_API_KEY: e.target.value })}
                    placeholder="ocean_key_..."
                    className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg p-2 focus:border-accentBlue text-gray-205 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Prospeo API Key</label>
                  <input
                    type="password"
                    value={keys.PROSPEO_API_KEY}
                    onChange={(e) => setKeys({ ...keys, PROSPEO_API_KEY: e.target.value })}
                    placeholder="prospeo_key_..."
                    className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg p-2 focus:border-accentBlue text-gray-205 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">OpenAI API Key</label>
                  <input
                    type="password"
                    value={keys.OPENAI_API_KEY}
                    onChange={(e) => setKeys({ ...keys, OPENAI_API_KEY: e.target.value })}
                    placeholder="sk-or-proj-..."
                    className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg p-2 focus:border-accentBlue text-gray-205 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Brevo (Sendinblue) API Key</label>
                  <input
                    type="password"
                    value={keys.BREVO_API_KEY}
                    onChange={(e) => setKeys({ ...keys, BREVO_API_KEY: e.target.value })}
                    placeholder="xkeysib-..."
                    className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg p-2 focus:border-accentBlue text-gray-205 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Eazyreach API Key</label>
                  <input
                    type="password"
                    value={keys.EAZYREACH_API_KEY}
                    onChange={(e) => setKeys({ ...keys, EAZYREACH_API_KEY: e.target.value })}
                    placeholder="eazy_key_..."
                    className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg p-2 focus:border-accentBlue text-gray-205 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="bg-gray-800 text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-accentBlue text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
                >
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Phone Dialer Simulator (Responsive) */}
      {showDialer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#16161a] border border-[#24262c] p-6 sm:p-8 rounded-2xl w-full max-w-[400px] space-y-5 shadow-2xl text-center">
            <div className="flex justify-between items-center border-b border-[#24262c]/50 pb-2">
              <span className="font-bold text-gray-200 text-xs">Outreach Dialer Integration</span>
              <button onClick={() => { setShowDialer(false); endCall(); }} className="text-gray-500 hover:text-gray-300">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {callStatus === '' && (
              <form onSubmit={handleDial} className="space-y-4 text-xs">
                <div className="space-y-2">
                  <label className="block text-gray-400 text-left">Enter Contact Phone Number</label>
                  <input
                    type="text"
                    required
                    placeholder="+1 (555) 019-2834"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-[#0e0e11] border border-[#24262c] rounded-lg p-2.5 text-center text-gray-200 tracking-wider text-sm focus:outline-none focus:border-accentBlue"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-accentGreen text-white py-2.5 rounded-lg font-bold flex items-center justify-center space-x-2 hover:bg-emerald-600 transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call Decision Maker</span>
                </button>
              </form>
            )}

            {callStatus === 'calling' && (
              <div className="py-6 space-y-3">
                <div className="w-12 h-12 bg-accentBlue/20 rounded-full flex items-center justify-center mx-auto animate-pulse">
                  <PhoneCall className="w-5 h-5 text-accentBlue" />
                </div>
                <p className="text-xs text-gray-400 font-medium">Dialing {phoneNumber}...</p>
                <button onClick={endCall} className="bg-rose-600 hover:bg-rose-500 text-white text-xs px-4 py-1.5 rounded-lg mx-auto">
                  Hang up
                </button>
              </div>
            )}

            {callStatus === 'connected' && (
              <div className="py-6 space-y-3">
                <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
                  <PhoneCall className="w-5 h-5 text-accentGreen" />
                </div>
                <p className="text-xs font-bold text-accentGreen">Call Connected</p>
                <p className="text-xs text-gray-205 font-mono">{formatTime(callTimer)}</p>
                <button onClick={endCall} className="w-full bg-rose-600 hover:bg-rose-500 text-white text-xs py-2 rounded-lg font-bold flex items-center justify-center space-x-1.5">
                  <PhoneOff className="w-4 h-4" />
                  <span>End Session</span>
                </button>
              </div>
            )}

            {callStatus === 'ended' && (
              <div className="py-6 space-y-2 text-xs">
                <p className="text-gray-400">Call Ended</p>
                <p className="text-[10px] text-gray-500">Duration: {formatTime(callTimer)}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 3: Help Overview Modal (Responsive) */}
      {showHelp && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#16161a] border border-[#24262c] p-5 sm:p-8 rounded-2xl w-full max-w-[680px] max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[#24262c]/50 pb-2">
              <div className="flex items-center space-x-2 text-accentBlue">
                <Info className="w-5 h-5" />
                <h3 className="font-bold text-gray-100 text-sm">Outreach Integration Help</h3>
              </div>
              <button onClick={() => setShowHelp(false)} className="text-gray-400 hover:text-gray-200">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="text-xs text-gray-300 space-y-4 pr-1">
              <div>
                <h4 className="font-bold text-gray-200">How to use the dashboard?</h4>
                <p className="text-gray-400 mt-1">
                  1. **Discover Companies**: Enter parameters (Industry, Location, size) and click search.
                  2. **Retrieve Contacts**: Click any company row. Prospeo finds decision makers.
                  3. **Generate Copy**: Select a contact, input your service and click Generate Draft.
                  4. **Deliver outreach**: Review/edit the copy, then click Send to dispatch via Brevo SMTP.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-gray-200">No API Keys?</h4>
                <p className="text-gray-400 mt-1">
                  If keys are not filled, the system runs in high-fidelity sandbox mode, mocking the responses so you can completely experience the flow. Click the Settings icon to configure keys dynamically.
                </p>
              </div>
            </div>
            
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowHelp(false)}
                className="bg-accentBlue text-white text-xs px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Close help
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
