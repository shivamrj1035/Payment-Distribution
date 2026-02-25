'use client';

// =============================================================================
// Daily Summary Dashboard — Shows key metrics in card format
// =============================================================================

import React from 'react';
import { DailySummary as DailySummaryType } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

interface DailySummaryProps {
    summary: DailySummaryType;
}

export default function DailySummary({ summary }: DailySummaryProps) {
    const cards = [
        {
            label: 'Total Transactions',
            value: summary.totalTransactions.toString(),
            icon: '📋',
            color: 'from-blue-500 to-blue-600',
        },
        {
            label: 'Total Money',
            value: formatCurrency(summary.totalMoney),
            icon: '💰',
            color: 'from-emerald-500 to-emerald-600',
        },
        {
            label: 'Bottles Sold',
            value: summary.totalBottlesSold.toString(),
            icon: '🧴',
            color: 'from-purple-500 to-purple-600',
        },
        {
            label: 'Bottles Given',
            value: summary.totalBottlesGiven.toString(),
            icon: '✅',
            color: 'from-amber-500 to-amber-600',
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {cards.map((card) => (
                <div
                    key={card.label}
                    className={`bg-gradient-to-br ${card.color} rounded-2xl p-4 text-white shadow-lg`}
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{card.icon}</span>
                    </div>
                    <p className="text-xl lg:text-2xl font-bold">{card.value}</p>
                    <p className="text-xs text-white/80 mt-1">{card.label}</p>
                </div>
            ))}
        </div>
    );
}
