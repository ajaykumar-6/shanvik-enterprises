import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

// @desc    Auth admin & get token
// @route   POST /api/auth/login
// @access  Public
export const loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const admin = await Admin.findOne({
      $or: [
        { email: email.toLowerCase() },
        { username: email }
      ]
    });

    if (admin && (await admin.matchPassword(password))) {
      res.json({
        id: admin.id,
        username: admin.username,
        email: admin.email,
        token: generateToken(admin.id),
      });
    } else {
      res.status(401).json({ message: "Invalid email/username or password" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register first admin
// @route   POST /api/auth/register
// @access  Public (Only if no admin exists)
export const registerAdmin = async (req, res) => {
  const { email, password, username } = req.body;

  try {
    const adminCount = await Admin.countDocuments({});
    if (adminCount > 0) {
      return res.status(400).json({ message: "Admin account already exists" });
    }

    const admin = await Admin.create({
      username: username || email.split("@")[0],
      email,
      password,
    });

    if (admin) {
      res.status(201).json({
        id: admin.id,
        username: admin.username,
        email: admin.email,
        token: generateToken(admin.id),
      });
    } else {
      res.status(400).json({ message: "Invalid admin data" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get admin profile
// @route   GET /api/auth/profile
// @access  Private
export const getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id);
    if (admin) {
      res.json({
        id: admin.id,
        username: admin.username,
        email: admin.email,
      });
    } else {
      res.status(404).json({ message: "Admin not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check setup status (if admins exist)
// @route   GET /api/auth/setup-status
// @access  Public
export const getSetupStatus = async (req, res) => {
  try {
    const adminCount = await Admin.countDocuments({});
    res.json({ needsSetup: adminCount === 0 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Logout admin
// @route   POST /api/auth/logout
// @access  Public
export const logoutAdmin = async (req, res) => {
  res.json({ message: "Logged out successfully" });
};
