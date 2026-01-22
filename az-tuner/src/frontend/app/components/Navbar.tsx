import React from 'react';
import Link from 'next/link';
import { Cloud } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
            <Cloud className="text-white" fill="white" size={24} />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-blue-600">CloudKeeper</span>
            <span className="px-2 py-0.5 bg-pink-500 text-white text-[10px] font-bold rounded uppercase">
              Tuner
            </span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link href="/features" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors">
            Features
          </Link>
          <Link href="/pricing" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors">
            Pricing
          </Link>
          <Link href="/dashboard" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors">
            Dashboard
          </Link>
          <Link href="/dashboard" className="btn-primary">
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}
