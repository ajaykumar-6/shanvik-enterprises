import Inquiry from "../models/Inquiry.js";
import { appendInquiry, syncPendingInquiries } from "../services/googleSheets.js";

// @desc    Create new inquiry
// @route   POST /api/inquiries
// @access  Public
export const createInquiry = async (req, res) => {
  const { name, phone, email, product, message } = req.body;

  if (!name || !phone || !message) {
    return res.status(400).json({ message: "Please provide name, phone, and message" });
  }

  try {
    // 1. Save locally in MongoDB
    const inquiry = await Inquiry.create({
      name,
      phone,
      email: email || "",
      product: product || "",
      message,
      syncedToSheets: false,
    });

    // 2. Try to sync to Google Sheets
    try {
      await appendInquiry(inquiry);
      inquiry.syncedToSheets = true;
      await inquiry.save();
    } catch (sheetError) {
      console.error("Google Sheets sync failed, will retry later:", sheetError.message);
      // Keep syncedToSheets as false. We don't throw an error to the user since the inquiry was saved in DB successfully.
    }

    // 3. Try to sync any previous pending inquiries in the background
    syncPendingInquiries().catch((err) => console.error("Error in background syncPendingInquiries:", err.message));

    res.status(201).json({
      success: true,
      message: "Inquiry saved successfully",
      data: inquiry,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all inquiries (For admin review if desired)
// @route   GET /api/inquiries
// @access  Private/Admin
export const getInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({}).sort({ created_at: -1 });
    res.json(inquiries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
