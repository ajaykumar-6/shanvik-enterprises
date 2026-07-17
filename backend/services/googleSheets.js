import { google } from "googleapis";
import Inquiry from "../models/Inquiry.js";

// Initialize JWT client for Google Service Account
const getGoogleAuthClient = () => {
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!clientEmail || !privateKey) {
    console.warn("Google Sheets credentials are not configured in environment variables.");
    return null;
  }

  // Format private key correctly (handling quotes and escaped newlines)
  const formattedPrivateKey = privateKey
    .replace(/"/g, "")
    .replace(/\\n/g, "\n");

  return new google.auth.JWT({
    email: clientEmail,
    key: formattedPrivateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
};

// Append a single inquiry row to Google Sheets
export const appendInquiry = async (inquiry) => {
  const auth = getGoogleAuthClient();
  if (!auth) {
    throw new Error("Google Sheets auth is not configured");
  }

  const sheetId = process.env.GOOGLE_SHEET_ID;
  if (!sheetId) {
    throw new Error("GOOGLE_SHEET_ID is not defined");
  }

  const sheets = google.sheets({ version: "v4", auth });

  const values = [
    [
      new Date(inquiry.created_at || inquiry.createdAt || Date.now()).toLocaleString("en-IN"), // Date & Time
      inquiry.name, // Name
      inquiry.phone, // Phone Number
      inquiry.message, // Description (Message)
    ],
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: "Queries!A:D",
    valueInputOption: "USER_ENTERED",
    resource: { values },
  });
};

// Retry syncing pending inquiries that failed to sync previously
export const syncPendingInquiries = async () => {
  try {
    const auth = getGoogleAuthClient();
    if (!auth) return; // Silent return if not configured yet

    const pending = await Inquiry.find({ syncedToSheets: false });
    if (pending.length === 0) return;

    console.log(`Found ${pending.length} pending inquiries to sync to Google Sheets...`);
    
    for (const inquiry of pending) {
      try {
        await appendInquiry(inquiry);
        inquiry.syncedToSheets = true;
        await inquiry.save();
        console.log(`Synced inquiry for ${inquiry.name} successfully.`);
      } catch (err) {
        console.error(`Failed to sync inquiry ${inquiry._id} for ${inquiry.name}:`, err.message);
        break; // Stop loop if sheets API is still down
      }
    }
  } catch (error) {
    console.error("Error running pending inquiries sync job:", error.message);
  }
};
