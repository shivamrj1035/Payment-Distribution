// =============================================================================
// Google Apps Script — REST API for Water Stall Management
// =============================================================================
// INSTRUCTIONS:
// 1. Open Google Sheets and create a new spreadsheet
// 2. Go to Extensions > Apps Script
// 3. Replace the default code with this entire file
// 4. Click Deploy > New Deployment > Web App
// 5. Set "Execute as" = Me, "Who has access" = Anyone
// 6. Copy the Web App URL and set it as NEXT_PUBLIC_GOOGLE_SCRIPT_URL in .env.local
// =============================================================================

// Sheet column indices (0-based)
const COL = {
    TRANSACTION_ID: 0,
    TIMESTAMP: 1,
    CUSTOMER_NAME: 2,
    PAYMENT_MODE: 3,
    AMOUNT_PAID: 4,
    BOTTLES_PURCHASED: 5,
    BOTTLES_GIVEN: 6,
    STATUS: 7,
    MARKED_BY: 8,
    LAST_UPDATED: 9,
};

/**
 * Handle GET requests — Fetch all transactions
 */
function doGet(e) {
    try {
        const action = e.parameter.action;

        if (action === 'getAll') {
            return getAllTransactions();
        }

        return jsonResponse({ error: 'Invalid action' });
    } catch (error) {
        return jsonResponse({ error: error.message });
    }
}

/**
 * Handle POST requests — Add or update transactions
 */
function doPost(e) {
    try {
        const body = JSON.parse(e.postData.contents);
        const action = body.action;

        if (action === 'add') {
            return addTransaction(body);
        }

        if (action === 'markCompleted') {
            return markAsCompleted(body);
        }

        return jsonResponse({ error: 'Invalid action' });
    } catch (error) {
        return jsonResponse({ error: error.message });
    }
}

/**
 * Fetch all transactions from the sheet
 */
function getAllTransactions() {
    const sheet = getSheet();
    const lastRow = sheet.getLastRow();

    if (lastRow <= 1) {
        return jsonResponse({ data: [] });
    }

    const data = sheet.getRange(2, 1, lastRow - 1, 10).getValues();

    const transactions = data.map(function (row) {
        return {
            transactionId: row[COL.TRANSACTION_ID],
            timestamp: row[COL.TIMESTAMP],
            customerName: row[COL.CUSTOMER_NAME],
            paymentMode: row[COL.PAYMENT_MODE],
            amountPaid: Number(row[COL.AMOUNT_PAID]),
            bottlesPurchased: Number(row[COL.BOTTLES_PURCHASED]),
            bottlesGiven: Number(row[COL.BOTTLES_GIVEN]),
            status: row[COL.STATUS],
            markedBy: row[COL.MARKED_BY],
            lastUpdated: row[COL.LAST_UPDATED],
        };
    });

    return jsonResponse({ data: transactions });
}

/**
 * Add a new transaction row
 */
function addTransaction(body) {
    const sheet = getSheet();

    sheet.appendRow([
        body.transactionId,
        body.timestamp,
        body.customerName || '',
        body.paymentMode,
        Number(body.amountPaid),
        Number(body.bottlesPurchased),
        Number(body.bottlesGiven) || 0,
        body.status || 'Pending',
        body.markedBy || '',
        body.lastUpdated || body.timestamp,
    ]);

    return jsonResponse({ success: true });
}

/**
 * Mark a transaction as completed
 */
function markAsCompleted(body) {
    const sheet = getSheet();
    const lastRow = sheet.getLastRow();

    if (lastRow <= 1) {
        return jsonResponse({ error: 'No transactions found' });
    }

    const data = sheet.getRange(2, 1, lastRow - 1, 10).getValues();

    for (var i = 0; i < data.length; i++) {
        if (data[i][COL.TRANSACTION_ID] === body.transactionId) {
            var rowNum = i + 2; // +2 because of 0-index and header row

            // Update Bottles Given = Bottles Purchased
            sheet.getRange(rowNum, COL.BOTTLES_GIVEN + 1).setValue(data[i][COL.BOTTLES_PURCHASED]);
            // Update Status
            sheet.getRange(rowNum, COL.STATUS + 1).setValue('Completed');
            // Update Marked By
            sheet.getRange(rowNum, COL.MARKED_BY + 1).setValue(body.distributorName || '');
            // Update Last Updated
            sheet.getRange(rowNum, COL.LAST_UPDATED + 1).setValue(body.lastUpdated || new Date().toISOString());

            return jsonResponse({ success: true });
        }
    }

    return jsonResponse({ error: 'Transaction not found' });
}

/**
 * Helper: Get the first sheet
 */
function getSheet() {
    return SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
}

/**
 * Helper: Return JSON response with CORS headers
 */
function jsonResponse(data) {
    return ContentService
        .createTextOutput(JSON.stringify(data))
        .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Setup: Run this once to create headers in the sheet
 */
function setupHeaders() {
    var sheet = getSheet();
    var headers = [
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

    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
}
