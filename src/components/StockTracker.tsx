'use client';

// =============================================================================
// Stock Tracker — Track initial stock and auto-calculate remaining
// =============================================================================

import React, { useState, useEffect } from 'react';

interface StockTrackerProps {
    totalBottlesSold: number;
}

export default function StockTracker({ totalBottlesSold }: StockTrackerProps) {
    const [initialStock, setInitialStock] = useState<number>(0);
    const [isEditing, setIsEditing] = useState(false);

    // Load initial stock from localStorage
    useEffect(() => {
        const saved = localStorage.getItem('water-stall-initial-stock');
        if (saved) {
            setInitialStock(Number(saved));
        } else {
            setIsEditing(true); // First time — prompt for input
        }
    }, []);

    const handleSave = (value: number) => {
        setInitialStock(value);
        localStorage.setItem('water-stall-initial-stock', value.toString());
        setIsEditing(false);
    };

    const remaining = initialStock - totalBottlesSold;

    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                    Stock Tracker
                </h3>
                <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="text-xs text-blue-500 hover:text-blue-700 font-medium cursor-pointer"
                >
                    {isEditing ? 'Cancel' : 'Edit Stock'}
                </button>
            </div>

            {isEditing ? (
                <div className="flex gap-2 items-end">
                    <div className="flex-1">
                        <label className="text-xs text-gray-500 mb-1 block">Initial Stock (bottles)</label>
                        <input
                            type="number"
                            min="0"
                            defaultValue={initialStock}
                            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm
                focus:outline-none focus:ring-2 focus:ring-blue-500"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleSave(Number((e.target as HTMLInputElement).value));
                                }
                            }}
                            id="stock-input"
                        />
                    </div>
                    <button
                        onClick={() => {
                            const input = document.getElementById('stock-input') as HTMLInputElement;
                            handleSave(Number(input.value));
                        }}
                        className="px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-medium
              hover:bg-blue-600 transition-colors cursor-pointer"
                    >
                        Save
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-3">
                    <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">{initialStock}</p>
                        <p className="text-xs text-gray-500">Initial</p>
                    </div>
                    <div className="text-center">
                        <p className="text-2xl font-bold text-blue-600">{totalBottlesSold}</p>
                        <p className="text-xs text-gray-500">Sold</p>
                    </div>
                    <div className="text-center">
                        <p className={`text-2xl font-bold ${remaining <= 10 ? 'text-red-500' : 'text-emerald-600'}`}>
                            {remaining}
                        </p>
                        <p className="text-xs text-gray-500">Remaining</p>
                    </div>
                </div>
            )}
        </div>
    );
}
