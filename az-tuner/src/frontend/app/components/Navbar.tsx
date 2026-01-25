"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { Cloud, LogOut, User, Settings as SettingsIcon } from "lucide-react";

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-500 rounded-xl blur-lg opacity-30"></div>
            <div className="relative p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
              <Cloud className="text-white" fill="white" size={24} />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-blue-600">CloudKeeper</span>
            <span className="px-2 py-0.5 bg-pink-500 text-white text-[10px] font-bold rounded uppercase">
              Tuner
            </span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {status === "authenticated" ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
              >
                Dashboard
              </Link>
              <Link
                href="/subscriptions"
                className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
              >
                Subscriptions
              </Link>
              <Link
                href="/finops"
                className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
              >
                FinOps
              </Link>
              <Link
                href="/security"
                className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
              >
                Security
              </Link>
              <Link
                href="/templates"
                className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
              >
                Templates
              </Link>
              <Link
                href="/admin/organizations"
                className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
              >
                Organizations
              </Link>
              {(session.user.role === "admin" || session.user.role === "ADMIN") && (
                <Link
                  href="/admin"
                  className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
                >
                  Admin
                </Link>
              )}
              
              <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
                <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg">
                  <User size={18} className="text-slate-600" />
                  <span className="text-sm font-semibold text-slate-700">
                    {session.user.name || session.user.email}
                  </span>
                  {(session.user.role === "admin" || session.user.role === "ADMIN") && (
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-bold rounded">
                      ADMIN
                    </span>
                  )}
                </div>
                
                <Link
                  href="/settings"
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Settings"
                >
                  <SettingsIcon size={20} className="text-slate-600" />
                </Link>
                
                <button
                  onClick={() => signOut()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors text-sm font-semibold"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                href="/features"
                className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
              >
                Features
              </Link>
              <Link
                href="/pricing"
                className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
              >
                Pricing
              </Link>
              <button
                onClick={() => signIn()}
                className="btn-primary text-sm"
              >
                Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
