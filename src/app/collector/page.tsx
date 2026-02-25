'use client';

// =============================================================================
// Payment Collector Panel — Record payments, view transactions, manage stock
// =============================================================================

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/Toast';
import TransactionTable from '@/components/TransactionTable';
import DailySummary from '@/components/DailySummary';
import StockTracker from '@/components/StockTracker';
import { Transaction, PaymentMode, TransactionFormData } from '@/lib/types';
import { fetchTransactions, addTransaction } from '@/lib/api';
import { generateUUID, calculateSummary, exportToCSV } from '@/lib/utils';

export default function CollectorPage() {
    const router = useRouter();
    const { showToast } = useToast();

    // State
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState<TransactionFormData>({
        customerName: '',
        paymentMode: 'Cash',
        amountPaid: 0,
        bottlesPurchased: 1,
    });

    // Auth check
    useEffect(() => {
        const role = sessionStorage.getItem('water-stall-role');
        if (role !== 'collector') {
            router.push('/');
        }
    }, [router]);

    // Fetch transactions
    const loadTransactions = useCallback(async () => {
        const result = await fetchTransactions();
        if (result.success && result.data) {
            // Sort by timestamp descending (newest first)
            const sorted = result.data.sort(
                (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
            );
            setTransactions(sorted);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadTransactions();

        // Poll every 10 seconds (less frequent for collector)
        const interval = setInterval(loadTransactions, 10000);
        return () => clearInterval(interval);
    }, [loadTransactions]);

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.amountPaid <= 0) {
            showToast('Please enter a valid amount', 'error');
            return;
        }

        if (formData.bottlesPurchased <= 0) {
            showToast('Please enter number of bottles', 'error');
            return;
        }

        setIsSubmitting(true);

        const transactionId = generateUUID();
        const timestamp = new Date().toISOString();

        const result = await addTransaction({
            ...formData,
            transactionId,
            timestamp,
        });

        if (result.success) {
            showToast('Transaction recorded successfully!', 'success');

            // Optimistic update — add to local state immediately
            const newTxn: Transaction = {
                transactionId,
                timestamp,
                customerName: formData.customerName,
                paymentMode: formData.paymentMode,
                amountPaid: formData.amountPaid,
                bottlesPurchased: formData.bottlesPurchased,
                bottlesGiven: 0,
                status: 'Pending',
                markedBy: '',
                lastUpdated: timestamp,
            };
            setTransactions((prev) => [newTxn, ...prev]);

            // Reset form
            setFormData({
                customerName: '',
                paymentMode: 'Cash',
                amountPaid: 0,
                bottlesPurchased: 1,
            });
        } else {
            showToast(result.error || 'Failed to record transaction', 'error');
        }

        setIsSubmitting(false);
    };

    const summary = calculateSummary(transactions);

    const handleLogout = () => {
        sessionStorage.removeItem('water-stall-role');
        router.push('/');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
                <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-xl">💳</span>
                        <div>
                            <h1 className="text-lg font-bold text-gray-900">Payment Collector</h1>
                            <p className="text-xs text-gray-500">Record &amp; manage payments</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => exportToCSV(transactions)}
                            className="px-3 py-2 text-xs font-medium text-gray-700 bg-gray-100
                hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
                        >
                            📥 Export CSV
                        </button>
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

                {/* Stock Tracker */}
                <StockTracker totalBottlesSold={summary.totalBottlesSold} />

                {/* Transaction Form */}
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
                        New Transaction
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Customer Name */}
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1 block">
                                Customer Name <span className="text-gray-400 font-normal">(optional)</span>
                            </label>
                            <input
                                type="text"
                                value={formData.customerName}
                                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                                placeholder="Walk-in customer"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                  placeholder:text-gray-400"
                            />
                        </div>

                        {/* Two column grid for mode and amount */}
                        <div className="grid grid-cols-2 gap-3">
                            {/* Payment Mode */}
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-1 block">
                                    Payment Mode
                                </label>
                                <select
                                    value={formData.paymentMode}
                                    onChange={(e) =>
                                        setFormData({ ...formData, paymentMode: e.target.value as PaymentMode })
                                    }
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm
                    focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                >
                                    <option value="Cash">💵 Cash</option>
                                    <option value="UPI">📱 UPI</option>
                                </select>
                            </div>

                            {/* Amount Paid */}
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-1 block">
                                    Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    value={formData.amountPaid || ''}
                                    onChange={(e) =>
                                        setFormData({ ...formData, amountPaid: Number(e.target.value) })
                                    }
                                    placeholder="0"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm
                    focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                        </div>

                        {/* Bottles Purchased */}
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1 block">
                                Bottles Purchased
                            </label>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            bottlesPurchased: Math.max(1, prev.bottlesPurchased - 1),
                                        }))
                                    }
                                    className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-300
                    text-gray-600 hover:bg-gray-100 transition-colors text-lg font-medium cursor-pointer"
                                >
                                    −
                                </button>
                                <input
                                    type="number"
                                    min="1"
                                    value={formData.bottlesPurchased}
                                    onChange={(e) =>
                                        setFormData({ ...formData, bottlesPurchased: Math.max(1, Number(e.target.value)) })
                                    }
                                    className="w-20 px-3 py-2 border border-gray-300 rounded-xl text-sm text-center
                    focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            bottlesPurchased: prev.bottlesPurchased + 1,
                                        }))
                                    }
                                    className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-300
                    text-gray-600 hover:bg-gray-100 transition-colors text-lg font-medium cursor-pointer"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold
                hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed
                cursor-pointer"
                        >
                            {isSubmitting ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Recording...
                                </span>
                            ) : (
                                '✓ Record Transaction'
                            )}
                        </button>
                    </form>
                </div>

                {/* Recent Transactions */}
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                            Recent Transactions
                        </h2>
                        <button
                            onClick={loadTransactions}
                            className="text-xs text-blue-500 hover:text-blue-700 font-medium cursor-pointer"
                        >
                            ↻ Refresh
                        </button>
                    </div>
                    <TransactionTable
                        transactions={transactions}
                        role="collector"
                        isLoading={isLoading}
                    />
                </div>
            </main>
        </div>
    );
}
