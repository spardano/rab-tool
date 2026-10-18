import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User as UserIcon, Building2, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export interface UserMenuProps {
  className?: string;
}

export const UserMenu: React.FC<UserMenuProps> = ({ className = '' }) => {
  const { user, profile, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (!user) return null;

  const displayName = profile?.fullName || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Pengguna';
  const displayEmail = user.email || '';
  const displayInstansi = profile?.instansi || user.user_metadata?.instansi;

  // Generate initials for avatar fallback
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((word: string) => word[0]?.toUpperCase())
    .join('') || 'U';

  const handleLogout = async () => {
    setIsOpen(false);
    await signOut();
    navigate('/login');
  };

  return (
    <div className={`relative ${className}`} ref={menuRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-lg border border-slate-200/80 hover:border-slate-300 hover:bg-slate-50 transition-all text-left group"
        title="Menu Akun Pengguna"
        aria-expanded={isOpen}
      >
        {profile?.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt={displayName}
            className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0"
          />
        ) : (
          <div className="w-7 h-7 rounded-full bg-teal-700 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
            {initials}
          </div>
        )}

        <div className="hidden sm:flex flex-col min-w-0 max-w-[130px]">
          <span className="text-xs font-bold text-slate-800 truncate leading-tight">
            {displayName}
          </span>
          <span className="text-[10px] text-slate-500 truncate leading-tight">
            {displayInstansi || displayEmail}
          </span>
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Header */}
          <div className="px-3.5 py-2.5 border-b border-slate-100">
            <p className="text-xs font-bold text-slate-900 truncate">
              {displayName}
            </p>
            <p className="text-[11px] text-slate-500 truncate mt-0.5">
              {displayEmail}
            </p>
            {displayInstansi && (
              <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-50 border border-teal-100 text-[10px] font-semibold text-teal-800">
                <Building2 className="w-3 h-3 text-teal-600" />
                <span className="truncate">{displayInstansi}</span>
              </div>
            )}
          </div>

          {/* Menu Items */}
          <div className="p-1">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar dari Akun</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

