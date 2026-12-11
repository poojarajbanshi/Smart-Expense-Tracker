
import dns from "node:dns";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/userModel.js";
import "dotenv/config";

async function resetPassword() {
  try {
    // DNS fix: MongoDB connection se pehle
    dns.setServers(["8.8.8.8"]);

    // MongoDB Atlas se connect
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("DB CONNECTED");

    // Existing user ko find karo
    const user = await User.findOne({
      email: "pooja-new@example.com"
    });

    if (!user) {
      console.log("User nahi mila. Email check karo.");
      return;
    }

    // Temporary password ka secure hash banao
    const hashedPassword = await bcrypt.hash("Test@12345", 10);

    user.password = hashedPassword;
    await user.save();

    console.log("Password reset successful!");
    console.log("Email: pooja-new@example.com");
    console.log("Temporary password: Test@12345");
  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

resetPassword();
