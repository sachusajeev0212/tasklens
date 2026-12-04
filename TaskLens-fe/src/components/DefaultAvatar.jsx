import React from 'react';
import { User } from 'lucide-react';

const DefaultAvatar = ({ name = 'Admin', size = 'md', className = '' }) => {
  const getInitial = (n) => {
    if (!n || typeof n !== 'string') return 'U';
    const clean = n.trim();
    if (!clean) return 'U';
    const parts = clean.split(/\s+/);
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  };

  const sizeClasses = {
    xs: 'w-5 h-5 text-[9px]',
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm'
  };

  const initials = getInitial(name);

  // Dynamic subtle background color based on name string hash
  const colors = [
    'bg-blue-600 text-white',
    'bg-indigo-600 text-white',
    'bg-emerald-600 text-white',
    'bg-amber-600 text-white',
    'bg-purple-600 text-white',
    'bg-cyan-600 text-white',
    'bg-rose-600 text-white'
  ];
  
  let hash = 0;
  for (let i = 0; i < (name || '').length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colorIndex = Math.abs(hash) % colors.length;
  const pickedColor = colors[colorIndex];

  return (
    <div
      className={`rounded-full ${pickedColor} font-bold flex items-center justify-center shrink-0 border border-white/20 shadow-xs select-none ${
        sizeClasses[size] || sizeClasses.md
      } ${className}`}
      title={name}
    >
      {initials}
    </div>
  );
};

export default DefaultAvatar;
