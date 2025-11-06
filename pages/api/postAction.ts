
import { google } from 'googleapis';
import type { NextApiRequest, NextApiResponse } from 'next';
import crypto from 'crypto';
import { Post } from '../../types/app';

// Define the structure for the API response
type ApiResponse = {
  success: boolean;
  message: string;
  data?: any;
};

// --- AUTHENTICATION ---
// Initialize the Google Sheets client
const getSheetsClient = async () => {
  const credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS || '{}');
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const authClient = await auth.getClient();
  return google.sheets({ version: 'v4', auth: authClient });
};

// --- CONSTANTS ---
const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID!;
const USERS_SHEET = process.env.USERS_SHEET_NAME!;
const POSTS_SHEET = process.env.POSTS_SHEET_NAME!;
const HASH_SECRET = 'a-secure-secret-for-your-app'; // Use a secret from environment variables in production

// --- HELPER FUNCTIONS ---

/**
 * Hashes a 4-digit PIN.
 * NOTE: For a simple 4-digit pin, this prevents plaintext storage.
 * In a real-world, high-security scenario, use a slow hashing algorithm like bcrypt.
 */
const hashPin = (pin: string): string => {
  return crypto.createHmac('sha256', HASH_SECRET).update(pin).digest('hex');
};

/**
 * Finds a row in a sheet by matching a value in a specific column.
 * Returns the entire row data and its index.
 */
const findRowByValue = async (sheets: any, sheetName: string, columnIndex: number, value: string) => {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: sheetName,
  });
  const rows = response.data.values || [];
  const rowIndex = rows.findIndex(row => row[columnIndex] === value);
  if (rowIndex === -1) {
    return null;
  }
  // Google Sheets row index is 1-based
  return { row: rows[rowIndex], index: rowIndex + 1 };
};


// --- API HANDLER ---
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  try {
    const {
      postId,
      action, // 'edit' or 'delete'
      pin,
      data,   // For 'edit' action { title, description }
    } = req.body;

    // --- Input Validation ---
    if (!postId || !action || !pin) {
      return res.status(400).json({ success: false, message: 'Missing required fields: postId, action, and pin are required.' });
    }
    if (action === 'edit' && !data) {
        return res.status(400).json({ success: false, message: 'Data is required for edit action.' });
    }
    if (!/^\d{4}$/.test(pin)) {
        return res.status(400).json({ success: false, message: 'PIN must be 4 digits.' });
    }

    const sheets = await getSheetsClient();

    // 1. Find the post and its owner (userId)
    const postRow = await findRowByValue(sheets, POSTS_SHEET, 0, postId); // postId in column A (index 0)
    if (!postRow) {
      return res.status(404).json({ success: false, message: `Post with ID '${postId}' not found.` });
    }
    const userId = postRow.row[3]; // userId in column D (index 3)
    if (!userId) {
        return res.status(500).json({ success: false, message: 'Post data is corrupted: missing userId.' });
    }

    // 2. Find the user and verify their PIN
    const userRow = await findRowByValue(sheets, USERS_SHEET, 0, userId); // userId in column A (index 0)
    if (!userRow) {
      return res.status(404).json({ success: false, message: `User with ID '${userId}' not found.` });
    }
    const storedPinHash = userRow.row[1]; // pinHash in column B (index 1)
    const incomingPinHash = hashPin(pin);

    if (storedPinHash !== incomingPinHash) {
      return res.status(401).json({ success: false, message: 'Invalid PIN. Please try again.' });
    }

    // 3. PIN is correct, perform the requested action
    if (action === 'delete') {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        requestBody: {
          requests: [{
            deleteDimension: {
              range: {
                sheetId: 0, // Assuming 'Posts' is the first sheet
                dimension: 'ROWS',
                startIndex: postRow.index - 1,
                endIndex: postRow.index,
              },
            },
          }],
        },
      });
      return res.status(200).json({ success: true, message: 'Post deleted successfully.' });
    
    } else if (action === 'edit') {
      const updatedPost: Partial<Post> = data;
      await sheets.spreadsheets.values.update({
          spreadsheetId: SPREADSHEET_ID,
          // Update title and description in columns B and C
          range: `${POSTS_SHEET}!B${postRow.index}:C${postRow.index}`,
          valueInputOption: 'USER_ENTERED',
          requestBody: {
              values: [[updatedPost.title, updatedPost.description]],
          },
      });
      return res.status(200).json({ success: true, message: 'Post updated successfully.' });
    } else {
        return res.status(400).json({ success: false, message: 'Invalid action specified.' });
    }

  } catch (error: any) {
    console.error('API Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'An internal server error occurred.' });
  }
}
