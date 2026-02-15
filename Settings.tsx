
import React from 'react';

interface Props {
  onBack: () => void;
  onLogout: () => void;
}

const settingsOptions = [
  { icon: '👤', title: 'Edit Profile', sub: 'Update shop and contact details' },
  { icon: '📦', title: 'My Orders', sub: 'Manage pending and shipped orders' },
  { icon: '🚚', title: 'Tracking', sub: 'Shipment and delivery status' },
  { icon: '🔄', title: 'Returns', sub: 'Manage customer return requests' },
  { icon: '📈', title: 'Performance', sub: 'Sales reports and analytics' },
  { icon: '📅', title: 'Scheduling', sub: 'Automate post and updates' },
  { icon: '❓', title: 'Help Center', sub: 'Support and documentation' },
];

const Settings: React.FC<Props> = ({ onBack, onLogout }) => {
  return (
    <div className="glass-card p-6 rounded-3xl w-full max-h-[90vh] overflow-y-auto custom-scrollbar">
      <div className="flex items-center mb-6">
        <button onClick={onBack} className="mr-4 text-xl hover:scale-110 transition-transform">←</button>
        <h2 className="text-xl font-bold">Seller Settings</h2>
      </div>

      <div className="space-y-2">
        {settingsOptions.map((opt, i) => (
          <button key={i} className="w-full p-4 bg-white/5 rounded-2xl flex items-center text-left hover:bg-white/10 transition-colors border border-transparent hover:border-white/10">
            <span className="text-2xl mr-4">{opt.icon}</span>
            <div>
              <p className="text-sm font-semibold">{opt.title}</p>
              <p className="text-[10px] text-gray-500">{opt.sub}</p>
            </div>
          </button>
        ))}
        
        <button 
          onClick={onLogout}
          className="w-full p-4 mt-4 bg-red-500/10 rounded-2xl flex items-center text-left hover:bg-red-500/20 transition-colors border border-red-500/20"
        >
          <span className="text-2xl mr-4">🚪</span>
          <div>
            <p className="text-sm font-semibold text-red-400">Logout</p>
            <p className="text-[10px] text-red-400/50">End current session</p>
          </div>
        </button>
      </div>
      
      <div className="mt-8 text-center text-[10px] text-gray-600">
        MarkitUp v1.0.2 - Powered by Google Gemini
      </div>
    </div>
  );
};

export default Settings;
