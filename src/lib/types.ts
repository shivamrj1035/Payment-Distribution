// =============================================================================
// Transaction & Application Types
// =============================================================================

export type PaymentMode = 'Cash' | 'UPI';
export type TransactionStatus = 'Pending' | 'Completed';
export type Role = 'collector' | 'distributor';

export interface Transaction {
  transactionId: string;
  timestamp: string;
  customerName: string;
  paymentMode: PaymentMode;
  amountPaid: number;
  bottlesPurchased: number;
  bottlesGiven: number;
  status: TransactionStatus;
  markedBy: string;
  lastUpdated: string;
}

export interface TransactionFormData {
  customerName: string;
  paymentMode: PaymentMode;
  amountPaid: number;
  bottlesPurchased: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface DailySummary {
  totalTransactions: number;
  totalMoney: number;
  totalBottlesSold: number;
  totalBottlesGiven: number;
}
