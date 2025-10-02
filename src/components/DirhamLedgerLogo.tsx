'use client';

import React from 'react';
import { TrendingUp, Shield, Coins } from 'lucide-react';

interface DirhamLedgerLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export default function DirhamLedgerLogo({
  size = 'md',
  showText = true,
  className = ''
}: DirhamLedgerLogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  const textSizeClasses = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl'
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Logo Icon */}
      <div className={`${sizeClasses[size]} relative`}>
        {/* Background gradient circle */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-teal-600 to-green-700 rounded-xl shadow-lg transform rotate-3"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-teal-500 to-green-600 rounded-xl shadow-md"></div>

        {/* Content */}
        <div className="relative w-full h-full flex items-center justify-center text-white rounded-xl">
          <div className="flex flex-col items-center justify-center">
            {/* Dirham symbol */}
            <div className="text-xs font-bold leading-none">د.م</div>
            {/* Blockchain indicator */}
            <div className="flex gap-0.5 mt-0.5">
              <div className="w-1 h-1 bg-white/80 rounded-full"></div>
              <div className="w-1 h-1 bg-white/60 rounded-full"></div>
              <div className="w-1 h-1 bg-white/40 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Security badge */}
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center">
          <Shield className="w-2 h-2 text-amber-900" />
        </div>
      </div>

      {/* Text */}
      {showText && (
        <div className="flex flex-col">
          <h1 className={`${textSizeClasses[size]} font-bold text-gray-900 leading-tight`}>
            دفتر الدرهم
          </h1>
          <p className="text-sm text-gray-600 leading-tight">
            DirhamLedger
          </p>
        </div>
      )}
    </div>
  );
}
