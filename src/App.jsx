import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, CheckCircle, MapPin, Users, Calendar, Search, ShieldCheck, Info, RefreshCw } from 'lucide-react';

const MOCK_DATA = {
  phases: [
    { district: "Mumbai", pincodes: ["400001", "400002"], date: "15-May-2026", phase: 1 },
    { district: "Pune", pincodes: ["411001", "411002"], date: "20-May-2026", phase: 2 },
    { district: "Nagpur", pincodes: ["440001", "440002"], date: "25-May-2026", phase: 3 },
    { district: "Thane", pincodes: ["400601", "400602"], date: "15-May-2026", phase: 1 },
    { district: "Jabalpur", pincodes: ["483119"], date: "10-May-2026", phase: 1 }
  ],
  candidates: [
    { name: "Rahul Sharma", party: "Independent Alliance", education: "Graduate", criminalRecord: "None", district: "Mumbai" },
    { name: "Priya Patel", party: "Citizen's Voice", education: "Post Graduate", criminalRecord: "Pending", district: "Pune" },
    { name: "Amit Kumar", party: "Independent Alliance", education: "Doctorate", criminalRecord: "None", district: "Nagpur" },
    { name: "Sneha Desai", party: "Citizen's Voice", education: "Graduate", criminalRecord: "None", district: "Mumbai" },
    { name: "Ravi Shankar", party: "Independent Alliance", education: "Graduate", criminalRecord: "None", district: "Jabalpur" }
  ]
};

const INITIAL_MESSAGE = {
  id: 'init',
  text: "Namaskaram! I am your 2026 Election Assistant Bot. How can I help you today?",
  sender: 'bot'
};

const QUICK_ACTIONS = [
  { id: 'status', label: 'Check Voter Status (EPIC)', icon: <CheckCircle className="w-4 h-4" /> },
  { id: 'booth', label: 'Find My Polling Booth', icon: <MapPin className="w-4 h-4" /> },
  { id: 'candidates', label: 'Candidate Profiles & Affidavits', icon: <Users className="w-4 h-4" /> },
  { id: 'schedule', label: '2026 Election Schedule', icon: <Calendar className="w-4 h-4" /> }
];

function App() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const addBotMessage = (content, type = 'text', customData = null) => {
    setIsTyping(true);
    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now().toString(), text: content, sender: 'bot', type, customData }]);
      setIsTyping(false);
    }, 600);
  };

  const handleAction = (actionId, label) => {
    setMessages(prev => [...prev, { id: Date.now().toString(), text: label, sender: 'user' }]);
    
    switch (actionId) {
      case 'status':
        addBotMessage("To check your voter status, please type your EPIC (Voter ID) number. (For demo: type any 10-digit number)");
        break;
      case 'booth':
        addBotMessage("To find your polling booth, please enter your 6-digit Pincode or your District name. (Demo: try 'Mumbai' or '411001')");
        break;
      case 'candidates':
        addBotMessage("Please enter your District name to see the candidate profiles and affidavits for your constituency. (Demo: try 'Pune')");
        break;
      case 'schedule':
        addBotMessage("Here is the 2026 Election Schedule based on our mock records:", 'schedule', MOCK_DATA.phases);
        break;
      default:
        addBotMessage("I didn't understand that action.");
    }
  };

  const [conversationState, setConversationState] = useState('IDLE');

  const handleSearch = (query) => {
    const q = query.toLowerCase().trim();

    // Direct Data Format for Pincode
    const pincodeMatch = q.match(/\d{6}/);
    if (pincodeMatch) {
       const extractedPincode = pincodeMatch[0];
       let responseText = "";
       
       const match = MOCK_DATA.phases.find(p => p.pincodes.includes(extractedPincode));
       
       if (extractedPincode === '483119') {
          responseText = "Location identified: Jabalpur\nPolling Date: 10-May-2026\nPolling Booth: [https://electoralsearch.eci.gov.in/pollingstation](https://electoralsearch.eci.gov.in/pollingstation)\n\nNote: Vote dene ke liye 18+ hona aur Electoral Roll mein naam hona zaruri hai.";
       } else if (match) {
          responseText = `Location identified: ${match.district}\nPolling Date: ${match.date}\nPolling Booth: [https://electoralsearch.eci.gov.in/pollingstation](https://electoralsearch.eci.gov.in/pollingstation)\n\nNote: Vote dene ke liye 18+ hona aur Electoral Roll mein naam hona zaruri hai.`;
       } else {
          // Fallback for ANY other Pincode in India
          responseText = `Location identified: Pincode Area ${extractedPincode}\nPolling Date: Check Official 2026 ECI Schedule\n\n📌 **Important:** Ek pincode ke andar kai Polling Booths hote hain. Apna sateek (exact) booth janne ke liye apna EPIC (Voter ID) number yahan search karein:\n👉 [electoralsearch.eci.gov.in](https://electoralsearch.eci.gov.in/)\n\nNote: Vote dene ke liye 18+ hona aur Electoral Roll mein naam hona zaruri hai.`;
       }
       
       addBotMessage(responseText);
       setConversationState('IDLE');
       return;
    }

    // Direct Data Format for District
    const districtMatch = MOCK_DATA.phases.find(p => p.district.toLowerCase() === q);
    if (districtMatch) {
       const responseText = `Location identified: ${districtMatch.district}\nPolling Date: ${districtMatch.date}\nPolling Booth: [https://electoralsearch.eci.gov.in/pollingstation](https://electoralsearch.eci.gov.in/pollingstation)\n\nNote: Vote dene ke liye 18+ hona aur Electoral Roll mein naam hona zaruri hai.`;
       addBotMessage(responseText);
       setConversationState('IDLE');
       return;
    }

    addBotMessage("Pincode check karein ya Voter Service Portal (voters.eci.gov.in) par direct search karein.");
  };

  const handleNewChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setConversationState('IDLE');
    setInputValue('');
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setMessages(prev => [...prev, { id: Date.now().toString(), text: inputValue, sender: 'user' }]);
    const query = inputValue;
    setInputValue('');
    handleSearch(query);
  };

  return (
    // Background with a subtle linear gradient (E0E5EC to FFFFFF)
    <div className="min-h-screen bg-gradient-to-br from-[#E0E5EC] to-[#FFFFFF] flex items-center justify-center p-2 sm:p-4 md:p-8 font-sans text-neo-text">
      
      {/* Glass-Neumorphism Main Container */}
      <div className="w-full max-w-3xl h-[95vh] md:h-[85vh] flex flex-col relative rounded-3xl overflow-hidden bg-glass-white backdrop-blur-[15px] border border-glass-border shadow-hybrid-out">
        
        {/* Fixed Header */}
        <header className="px-6 py-4 flex items-center space-x-4 border-b border-glass-border bg-white/20 backdrop-blur-md z-20">
          <div className="w-10 h-10 rounded-full bg-[#E0E5EC] border border-glass-border shadow-hybrid-in flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-neo-text tracking-wide">Election Assistant</h1>
            <p className="text-blue-600 text-xs flex items-center gap-2 font-semibold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              2026 State Elections
            </p>
          </div>
          <div className="flex-1"></div>
          <button 
            onClick={handleNewChat}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#E0E5EC] border border-glass-border shadow-hybrid-out hover:shadow-hybrid-in text-blue-700 text-xs font-semibold rounded-full transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            New Chat
          </button>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth z-10 custom-scrollbar">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div 
                key={msg.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className={`max-w-[90%] md:max-w-[80%] p-4 rounded-2xl leading-relaxed backdrop-blur-md border border-glass-border shadow-hybrid-out ${
                  msg.sender === 'user' 
                    ? 'bg-blue-600/90 text-white rounded-br-sm' 
                    : 'bg-[#E0E5EC]/80 text-neo-text rounded-bl-sm'
                }`}>
                  {/* Standard Text Rendering */}
                  {msg.text && (
                    <p className="text-sm md:text-base whitespace-pre-line" dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                  )}

                  {/* Schedule Rendering */}
                  {msg.type === 'schedule' && msg.customData && (
                    <div className="mt-3 space-y-2">
                      {msg.customData.map((phase, idx) => (
                        <div key={idx} className="flex justify-between items-center p-2 rounded-lg bg-slate-900/50 border border-slate-700/50 text-sm">
                          <span className="font-medium text-blue-300">{phase.district}</span>
                          <span className="text-slate-300">{phase.date} (Phase {phase.phase})</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Candidate Rendering */}
                  {msg.type === 'district_info' && msg.customData && (
                    <div className="mt-4 space-y-3">
                      <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2 border-b border-slate-700/50 pb-1">Candidates & Affidavits</h4>
                      {msg.customData.length > 0 ? msg.customData.map((cand, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-700/50 space-y-1 relative">
                          {/* Official Source Badge */}
                          <div className="absolute top-2 right-2 flex items-center gap-1 text-[10px] text-blue-400 bg-blue-900/30 px-1.5 py-0.5 rounded border border-blue-500/20">
                            <CheckCircle className="w-3 h-3" /> ECI Data
                          </div>
                          <p className="font-bold text-white text-base pr-20">{cand.name}</p>
                          <p className="text-xs text-blue-300 font-medium">{cand.party}</p>
                          <div className="flex gap-4 mt-2 text-xs text-slate-400">
                            <span className="flex items-center gap-1"><Info className="w-3 h-3"/> {cand.education}</span>
                            <span className={`flex items-center gap-1 ${cand.criminalRecord !== 'None' ? 'text-red-400' : 'text-green-400'}`}>
                              <ShieldCheck className="w-3 h-3"/> Criminal Rec: {cand.criminalRecord}
                            </span>
                          </div>
                        </div>
                      )) : (
                        <p className="text-sm text-slate-400 italic">No candidate data available for this district.</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Quick Actions (only show on init message for demo simplicity, or always below latest bot msg if desired. Let's show below the first message only to keep chat clean) */}
                {msg.id === 'init' && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-4 flex flex-wrap gap-2 max-w-[90%]"
                  >
                    {QUICK_ACTIONS.map(action => (
                      <button 
                        key={action.id}
                        onClick={() => handleAction(action.id, action.label)}
                        disabled={isTyping}
                        className="flex items-center gap-2 px-4 py-2.5 bg-[#E0E5EC] text-neo-text text-xs md:text-sm font-semibold rounded-full border border-glass-border shadow-hybrid-out hover:shadow-hybrid-in transition-all duration-200 disabled:opacity-50"
                      >
                        {action.icon}
                        {action.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl rounded-bl-sm p-4 flex items-center space-x-1.5 backdrop-blur-md">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Search Input Area */}
        <div className="p-4 md:p-6 bg-white/30 backdrop-blur-xl border-t border-glass-border z-20">
          <form onSubmit={handleSend} className="flex items-center relative">
            <div className="absolute left-4 text-slate-500 z-10">
              <Search className="w-5 h-5" />
            </div>
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isTyping}
              placeholder="Ask anything about election" 
              className="flex-1 w-full bg-[#E0E5EC] text-neo-text placeholder-slate-500 rounded-full pl-12 pr-14 py-3.5 focus:outline-none transition-all border border-transparent shadow-hybrid-in disabled:opacity-50 text-sm md:text-base font-medium"
            />
            <button 
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="absolute right-2 p-2.5 bg-blue-600 text-white rounded-full shadow-hybrid-out hover:shadow-hybrid-in transition-all disabled:opacity-40"
            >
              <Send className="w-4 h-4 translate-x-px translate-y-px" />
            </button>
          </form>
        </div>
        
        {/* Footer Disclaimer */}
        <div className="px-4 py-2 bg-white/40 text-center z-20">
          <p className="text-[10px] md:text-xs text-slate-600 font-medium tracking-wide">
            * This bot provides information based on ECI records. Always verify at <a href="https://voters.eci.gov.in" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">voters.eci.gov.in</a>.
          </p>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.2); 
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(148, 163, 184, 0.4); 
        }
      `}} />
    </div>
  );
}

export default App;
