import React from 'react';
import { LogOut, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';

export const RecoverAILogo = ({ size = 'md' }) => (
  <div className={`flex items-center gap-2 ${size === 'lg' ? 'gap-3' : ''}`}>
    <div className={`
      ${size === 'lg' ? 'w-10 h-10 text-lg' : 'w-8 h-8 text-sm'}
      bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold
    `}>
      R+
    </div>
    <div>
      <span className={`font-semibold text-gray-900 ${size === 'lg' ? 'text-xl' : 'text-base'}`}>
        RecoverAI
      </span>
      {size === 'lg' && (
        <p className="text-xs text-gray-400 leading-none mt-0.5">
          Intelligent Post-Discharge Care
        </p>
      )}
    </div>
  </div>
);

const NavBar = ({ role, titleText }) => {
  const { user, logout, alerts } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const unreadCount = alerts.filter(a => !a.is_read).length;
  
  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2) : 'U';

  return (
    <nav className="bg-white border-b border-gray-100 h-16 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto h-full px-6 flex justify-between items-center">
        {/* Left: Branding */}
        <div className="flex items-center">
          <RecoverAILogo size="md" />
        </div>

        {/* Center: Breadcrumbs */}
        <div className="hidden md:flex flex-1 justify-center">
          <span className="text-gray-500 font-medium text-sm">
            {titleText || (role === 'patient' ? 'Patient Portal' : role === 'doctor' ? 'Doctor Dashboard' : 'Caregiver Portal')}
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center space-x-6">
          <div className="relative text-gray-400 hover:text-indigo-600 transition-colors cursor-pointer">
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[10px] items-center justify-center text-white font-bold ring-2 ring-white">
                  {unreadCount}
                </span>
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-3 border-l border-gray-200 pl-6">
            <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
              {initials}
            </div>
            <button onClick={handleLogout} className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-700">
              <LogOut size={16} className="mr-1.5" /> Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
