// =============================================================================
// API Helper Functions — Communicate with Google Apps Script Web App
// =============================================================================

import { Transaction, TransactionFormData, ApiResponse } from './types';

const SCRIPT_URL = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || '';

/**
 * Fetch all transactions from Google Sheet
 */
export async function fetchTransactions(): Promise<ApiResponse<Transaction[]>> {
    try {
        const response = await fetch(`${SCRIPT_URL}?action=getAll`, {
            method: 'GET',
            cache: 'no-store',
        });

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        if (data.error) {
            return { success: false, error: data.error };
        }

        return { success: true, data: data.data || [] };
    } catch (error) {
        console.error('Failed to fetch transactions:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to fetch transactions',
        };
    }
}

/**
 * Add a new transaction to Google Sheet
 */
export async function addTransaction(
    formData: TransactionFormData & { transactionId: string; timestamp: string }
): Promise<ApiResponse> {
    try {
        const response = await fetch(SCRIPT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({
                action: 'add',
                ...formData,
                bottlesGiven: 0,
                status: 'Pending',
                markedBy: '',
                lastUpdated: formData.timestamp,
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        if (data.error) {
            return { success: false, error: data.error };
        }

        return { success: true };
    } catch (error) {
        console.error('Failed to add transaction:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to add transaction',
        };
    }
}

/**
 * Mark a transaction as completed (bottles given)
 */
export async function markCompleted(
    transactionId: string,
    distributorName: string
): Promise<ApiResponse> {
    try {
        const response = await fetch(SCRIPT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({
                action: 'markCompleted',
                transactionId,
                distributorName,
                lastUpdated: new Date().toISOString(),
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        if (data.error) {
            return { success: false, error: data.error };
        }

        return { success: true };
    } catch (error) {
        console.error('Failed to mark completed:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to mark transaction as completed',
        };
    }
}
