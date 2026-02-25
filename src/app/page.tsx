'use client';

// =============================================================================
// Home Page — Role Selection Screen
// =============================================================================

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/Toast';
import { Role } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!selectedRole) {
      showToast('Please select a role first', 'error');
      return;
    }

    if (!password.trim()) {
      showToast('Please enter the password', 'error');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: selectedRole, password }),
      });

      const data = await res.json();

      if (data.success) {
        // Store role in sessionStorage for route protection
        sessionStorage.setItem('water-stall-role', selectedRole);
        showToast(`Welcome! Redirecting to ${selectedRole} panel...`, 'success');
        router.push(`/${selectedRole}`);
      } else {
        showToast(data.error || 'Incorrect password', 'error');
      }
    } catch {
      showToast('Failed to authenticate. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const roles: { id: Role; title: string; desc: string; icon: string; gradient: string }[] = [
    {
      id: 'collector',
      title: 'Payment Collector',
      desc: 'Record payments and manage transactions',
      icon: '💳',
      gradient: 'from-blue-500 to-indigo-600',
    },
    {
      id: 'distributor',
      title: 'Distributor',
      desc: 'Manage bottle distribution and fulfillment',
      icon: '🚰',
      gradient: 'from-emerald-500 to-teal-600',
    },
  ];

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4">
            <span className="text-3xl">💧</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Water Stall Manager</h1>
          <p className="text-gray-500 text-sm mt-1">Select your role to continue</p>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => {
                setSelectedRole(role.id);
                setPassword('');
              }}
              className={`p-5 rounded-2xl border-2 text-left transition-all cursor-pointer
                ${selectedRole === role.id
                  ? `border-transparent bg-gradient-to-br ${role.gradient} text-white shadow-lg scale-[1.02]`
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                }`}
            >
              <span className="text-2xl block mb-2">{role.icon}</span>
              <h3 className={`font-bold text-sm ${selectedRole === role.id ? 'text-white' : 'text-gray-900'}`}>
                {role.title}
              </h3>
              <p className={`text-xs mt-1 ${selectedRole === role.id ? 'text-white/80' : 'text-gray-500'}`}>
                {role.desc}
              </p>
            </button>
          ))}
        </div>

        {/* Password Input */}
        {selectedRole && (
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm animate-scale-in">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Enter Password for{' '}
              <span className="capitalize font-semibold">{selectedRole}</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              placeholder="Enter access password"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                placeholder:text-gray-400"
              autoFocus
            />

            <button
              onClick={handleLogin}
              disabled={isLoading}
              className="w-full mt-3 px-4 py-3 bg-gray-900 text-white rounded-xl text-sm font-medium
                hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed
                cursor-pointer"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying...
                </span>
              ) : (
                'Continue →'
              )}
            </button>
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          Water Stall Management System • {new Date().getFullYear()}
        </p>
      </div>
    </main>
  );
}
