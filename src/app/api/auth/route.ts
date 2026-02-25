// =============================================================================
// Auth API Route — Verifies role-based passwords server-side
// =============================================================================

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { role, password } = await request.json();

        if (!role || !password) {
            return NextResponse.json(
                { success: false, error: 'Role and password are required' },
                { status: 400 }
            );
        }

        // Passwords stored securely in environment variables
        const validPasswords: Record<string, string | undefined> = {
            collector: process.env.COLLECTOR_PASSWORD,
            distributor: process.env.DISTRIBUTOR_PASSWORD,
        };

        const expectedPassword = validPasswords[role];

        if (!expectedPassword) {
            return NextResponse.json(
                { success: false, error: 'Invalid role' },
                { status: 400 }
            );
        }

        if (password === expectedPassword) {
            return NextResponse.json({ success: true });
        }

        return NextResponse.json(
            { success: false, error: 'Incorrect password' },
            { status: 401 }
        );
    } catch {
        return NextResponse.json(
            { success: false, error: 'Server error' },
            { status: 500 }
        );
    }
}
