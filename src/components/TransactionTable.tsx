'use client';

// =============================================================================
// Transaction Table — Shared between Collector and Distributor panels
// =============================================================================

import React from 'react';
import { Transaction } from '@/lib/types';
import { formatCurrency, formatTimestamp } from '@/lib/utils';

interface TransactionTableProps {
    transactions: Transaction[];
    role: 'collector' | 'distributor';
    onMarkCompleted?: (transaction: Transaction) => void;
    isLoading?: boolean;
}

export default function TransactionTable({
    transactions,
    role,
    onMarkCompleted,
    isLoading = false,
}: TransactionTableProps) {
    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
                <div className="flex items-center justify-center gap-3">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-gray-500 text-sm">Loading transactions...</span>
                </div>
            </div>
        );
    }

    if (transactions.length === 0) {
        return (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm text-center">
                <p className="text-gray-400 text-lg mb-1">📭</p>
                <p className="text-gray-500 text-sm">No transactions found</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-gray-100">
                {transactions.map((txn) => (
                    <div
                        key={txn.transactionId}
                        className={`p-4 ${txn.status === 'Pending'
                                ? 'border-l-4 border-l-amber-400 bg-amber-50/50'
                                : 'border-l-4 border-l-emerald-400 bg-emerald-50/30'
                            }`}
                    >
                        <div className="flex items-start justify-between mb-2">
                            <div>
                                <p className="font-semibold text-gray-900 text-sm">
                                    {txn.customerName || 'Walk-in Customer'}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {formatTimestamp(txn.timestamp)}
                                </p>
                            </div>
                            <span
                                className={`text-xs font-medium px-2.5 py-1 rounded-full ${txn.status === 'Pending'
                                        ? 'bg-amber-100 text-amber-700'
                                        : 'bg-emerald-100 text-emerald-700'
                                    }`}
                            >
                                {txn.status}
                            </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center mt-3 mb-2">
                            <div>
                                <p className="text-sm font-bold text-gray-900">{formatCurrency(txn.amountPaid)}</p>
                                <p className="text-xs text-gray-500">Amount</p>
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-900">{txn.bottlesPurchased}</p>
                                <p className="text-xs text-gray-500">Purchased</p>
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-900">{txn.bottlesGiven}</p>
                                <p className="text-xs text-gray-500">Given</p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${txn.paymentMode === 'UPI'
                                    ? 'bg-violet-100 text-violet-700'
                                    : 'bg-gray-100 text-gray-600'
                                }`}>
                                {txn.paymentMode}
                            </span>

                            {role === 'distributor' && txn.status === 'Pending' && onMarkCompleted && (
                                <button
                                    onClick={() => onMarkCompleted(txn)}
                                    className="px-3 py-1.5 bg-emerald-500 text-white text-xs font-medium
                    rounded-lg hover:bg-emerald-600 transition-colors cursor-pointer"
                                >
                                    ✓ Mark Given
                                </button>
                            )}

                            {txn.status === 'Completed' && txn.markedBy && (
                                <span className="text-xs text-gray-400">by {txn.markedBy}</span>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                            <th className="px-4 py-3 text-left font-semibold">Time</th>
                            <th className="px-4 py-3 text-left font-semibold">Customer</th>
                            <th className="px-4 py-3 text-left font-semibold">Mode</th>
                            <th className="px-4 py-3 text-right font-semibold">Amount</th>
                            <th className="px-4 py-3 text-center font-semibold">Purchased</th>
                            <th className="px-4 py-3 text-center font-semibold">Given</th>
                            <th className="px-4 py-3 text-center font-semibold">Status</th>
                            {role === 'distributor' && (
                                <th className="px-4 py-3 text-center font-semibold">Action</th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {transactions.map((txn) => (
                            <tr
                                key={txn.transactionId}
                                className={`transition-colors ${txn.status === 'Pending'
                                        ? 'bg-amber-50/60 hover:bg-amber-50'
                                        : 'bg-emerald-50/30 hover:bg-emerald-50/50'
                                    }`}
                            >
                                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                    {formatTimestamp(txn.timestamp)}
                                </td>
                                <td className="px-4 py-3 text-gray-900 font-medium">
                                    {txn.customerName || 'Walk-in'}
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${txn.paymentMode === 'UPI'
                                            ? 'bg-violet-100 text-violet-700'
                                            : 'bg-gray-100 text-gray-600'
                                        }`}>
                                        {txn.paymentMode}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right font-semibold text-gray-900">
                                    {formatCurrency(txn.amountPaid)}
                                </td>
                                <td className="px-4 py-3 text-center text-gray-700">{txn.bottlesPurchased}</td>
                                <td className="px-4 py-3 text-center text-gray-700">{txn.bottlesGiven}</td>
                                <td className="px-4 py-3 text-center">
                                    <span
                                        className={`text-xs font-medium px-2.5 py-1 rounded-full ${txn.status === 'Pending'
                                                ? 'bg-amber-100 text-amber-700'
                                                : 'bg-emerald-100 text-emerald-700'
                                            }`}
                                    >
                                        {txn.status}
                                    </span>
                                </td>
                                {role === 'distributor' && (
                                    <td className="px-4 py-3 text-center">
                                        {txn.status === 'Pending' && onMarkCompleted ? (
                                            <button
                                                onClick={() => onMarkCompleted(txn)}
                                                className="px-3 py-1.5 bg-emerald-500 text-white text-xs font-medium
                          rounded-lg hover:bg-emerald-600 transition-colors cursor-pointer"
                                            >
                                                ✓ Mark Given
                                            </button>
                                        ) : (
                                            <span className="text-xs text-gray-400">
                                                {txn.markedBy ? `by ${txn.markedBy}` : '—'}
                                            </span>
                                        )}
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
