// =============================================================================
// Utility Functions
// =============================================================================

import { Transaction, DailySummary } from './types';

/**
 * Generate a UUID for transaction IDs
 */
export function generateUUID(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    // Fallback for environments without crypto.randomUUID
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

/**
 * Format currency in INR
 */
export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);
}

/**
 * Format ISO timestamp to readable string
 */
export function formatTimestamp(iso: string): string {
    try {
        const date = new Date(iso);
        return date.toLocaleString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
        });
    } catch {
        return iso;
    }
}

/**
 * Calculate daily summary from transactions
 */
export function calculateSummary(transactions: Transaction[]): DailySummary {
    return transactions.reduce(
        (acc, txn) => ({
            totalTransactions: acc.totalTransactions + 1,
            totalMoney: acc.totalMoney + txn.amountPaid,
            totalBottlesSold: acc.totalBottlesSold + txn.bottlesPurchased,
            totalBottlesGiven: acc.totalBottlesGiven + txn.bottlesGiven,
        }),
        { totalTransactions: 0, totalMoney: 0, totalBottlesSold: 0, totalBottlesGiven: 0 }
    );
}

/**
 * Export transactions to CSV and trigger download
 */
export function exportToCSV(transactions: Transaction[]): void {
    const headers = [
        'Transaction ID',
        'Timestamp',
        'Customer Name',
        'Payment Mode',
        'Amount Paid',
        'Bottles Purchased',
        'Bottles Given',
        'Status',
        'Marked By',
        'Last Updated',
    ];

    const rows = transactions.map((t) => [
        t.transactionId,
        t.timestamp,
        t.customerName,
        t.paymentMode,
        t.amountPaid.toString(),
        t.bottlesPurchased.toString(),
        t.bottlesGiven.toString(),
        t.status,
        t.markedBy,
        t.lastUpdated,
    ]);

    const csvContent = [headers, ...rows]
        .map((row) => row.map((cell) => `"${cell}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `water-stall-transactions-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
