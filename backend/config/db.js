import mongoose from "mongoose";
import Admin from "../models/Admin.js";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Seed default admin if it doesn't exist
    const defaultEmail = "mahendarkatikenapally@gmail.com";
    const defaultUsername = "admin";
    
    const adminExists = await Admin.findOne({
      $or: [{ email: defaultEmail }, { username: defaultUsername }],
    });

    if (!adminExists) {
      await Admin.create({
        username: defaultUsername,
        email: defaultEmail,
        password: "mahiAnuBannu@654", // Hashed automatically by the model's pre-save middleware
      });
      console.log("Default administrator account seeded successfully.");
    } else {
      console.log("Administrator account already exists.");
    }
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
