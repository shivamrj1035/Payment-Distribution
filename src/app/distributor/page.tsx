'use client';

// =============================================================================
// Distributor Panel — View pending transactions & mark bottles as given
// =============================================================================

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/Toast';
import TransactionTable from '@/components/TransactionTable';
import DailySummary from '@/components/DailySummary';
import ConfirmModal from '@/components/ConfirmModal';
import { Transaction } from '@/lib/types';
import { fetchTransactions, markCompleted } from '@/lib/api';
import { calculateSummary } from '@/lib/utils';

export default function DistributorPage() {
    const router = useRouter();
    const { showToast } = useToast();

    // State
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [distributorName, setDistributorName] = useState('');
    const [showNameInput, setShowNameInput] = useState(true);
    const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
    const [isMarking, setIsMarking] = useState(false);
    const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

    // Auth check
    useEffect(() => {
        const role = sessionStorage.getItem('water-stall-role');
        if (role !== 'distributor') {
            router.push('/');
        }

        // Restore distributor name from sessionStorage
        const savedName = sessionStorage.getItem('water-stall-distributor-name');
        if (savedName) {
            setDistributorName(savedName);
            setShowNameInput(false);
        }
    }, [router]);

    // Fetch transactions
    const loadTransactions = useCallback(async () => {
        const result = await fetchTransactions();
        if (result.success && result.data) {
            // Sort: Pending first, then Completed; within each group sort by timestamp
            const sorted = result.data.sort((a, b) => {
                if (a.status === 'Pending' && b.status === 'Completed') return -1;
                if (a.status === 'Completed' && b.status === 'Pending') return 1;
                return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
            });
            setTransactions(sorted);
            setLastRefresh(new Date());
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadTransactions();

        // Auto-refresh every 5 seconds
        const interval = setInterval(loadTransactions, 5000);
        return () => clearInterval(interval);
    }, [loadTransactions]);

    // Handle distributor name save
    const handleSaveName = () => {
        if (!distributorName.trim()) {
            showToast('Please enter your name', 'error');
            return;
        }
        sessionStorage.setItem('water-stall-distributor-name', distributorName.trim());
        setShowNameInput(false);
        showToast(`Welcome, ${distributorName.trim()}!`, 'success');
    };

    // Handle mark as completed
    const handleMarkCompleted = async () => {
        if (!selectedTxn) return;

        setIsMarking(true);

        const result = await markCompleted(selectedTxn.transactionId, distributorName);

        if (result.success) {
            showToast('Bottles marked as given! ✓', 'success');

            // Optimistic update
            setTransactions((prev) =>
                prev
                    .map((t) =>
                        t.transactionId === selectedTxn.transactionId
                            ? {
                                ...t,
                                bottlesGiven: t.bottlesPurchased,
                                status: 'Completed' as const,
                                markedBy: distributorName,
                                lastUpdated: new Date().toISOString(),
                            }
                            : t
                    )
                    .sort((a, b) => {
                        if (a.status === 'Pending' && b.status === 'Completed') return -1;
                        if (a.status === 'Completed' && b.status === 'Pending') return 1;
                        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
                    })
            );
        } else {
            showToast(result.error || 'Failed to update. Please try again.', 'error');
        }

        setIsMarking(false);
        setSelectedTxn(null);
    };

    const summary = calculateSummary(transactions);
    const pendingCount = transactions.filter((t) => t.status === 'Pending').length;

    const handleLogout = () => {
        sessionStorage.removeItem('water-stall-role');
        sessionStorage.removeItem('water-stall-distributor-name');
        router.push('/');
    };

    // Show name input first
    if (showNameInput) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-gray-50 via-emerald-50 to-teal-50">
                <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 p-6 shadow-lg">
                    <div className="text-center mb-6">
                        <span className="text-3xl block mb-2">🚰</span>
                        <h2 className="text-xl font-bold text-gray-900">Welcome, Distributor</h2>
                        <p className="text-sm text-gray-500 mt-1">Enter your name to get started</p>
                    </div>

                    <input
                        type="text"
                        value={distributorName}
                        onChange={(e) => setDistributorName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                        placeholder="Your name"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm
              focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent
              placeholder:text-gray-400"
                        autoFocus
                    />

                    <button
                        onClick={handleSaveName}
                        className="w-full mt-3 px-4 py-3 bg-emerald-500 text-white rounded-xl text-sm font-medium
              hover:bg-emerald-600 transition-colors cursor-pointer"
                    >
                        Continue →
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
                <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-xl">🚰</span>
                        <div>
                            <h1 className="text-lg font-bold text-gray-900">Distributor</h1>
                            <p className="text-xs text-gray-500">Logged in as {distributorName}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {pendingCount > 0 && (
                            <span className="px-2.5 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full animate-pulse-soft">
                                {pendingCount} pending
                            </span>
                        )}
                        <button
                            onClick={handleLogout}
                            className="px-3 py-2 text-xs font-medium text-red-600 bg-red-50
                hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
                {/* Daily Summary */}
                <DailySummary summary={summary} />

                {/* Refresh Bar */}
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                        Transactions
                    </h2>
                    <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400">
                            Last refreshed: {lastRefresh.toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                                second: '2-digit',
                                hour12: true,
                            })}
                        </span>
                        <button
                            onClick={loadTransactions}
                            className="px-3 py-1.5 text-xs font-medium text-emerald-600 bg-emerald-50
                hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
                        >
                            ↻ Refresh
                        </button>
                    </div>
                </div>

                {/* Transaction Table */}
                <TransactionTable
                    transactions={transactions}
                    role="distributor"
                    onMarkCompleted={(txn) => setSelectedTxn(txn)}
                    isLoading={isLoading}
                />
            </main>

            {/* Confirmation Modal */}
            <ConfirmModal
                isOpen={!!selectedTxn}
                title="Confirm Bottle Distribution"
                message={
                    selectedTxn
                        ? `Give ${selectedTxn.bottlesPurchased} bottle(s) to ${selectedTxn.customerName || 'Walk-in Customer'}?`
                        : ''
                }
                confirmLabel={isMarking ? 'Processing...' : '✓ Mark as Given'}
                onConfirm={handleMarkCompleted}
                onCancel={() => !isMarking && setSelectedTxn(null)}
            />
        </div>
    );
}
