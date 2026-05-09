import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
const router = express.Router();

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "15d" });
};

router.post("/register", async (req, res) => {
  try {
    const { username, email, password, profilePicture } = req.body;
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }

    if (username.length < 3) {
      return res
        .status(400)
        .json({ message: "Username must be at least 3 characters long" });
    }

    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User with this email or username already exists" });
    }
    const randomProfileImage = `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`;

    const user = new User({
      username,
      email,
      password,
      profilePicture: randomProfileImage,
    });

    await user.save();

    const token = generateToken(user._id);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        profilePicture: user.profilePicture,
        password: user.password,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  // check if user exists
  const existingUser = await User.findOne({ email });
  if (!existingUser) {
    return res.status(400).json({ message: "Invalid email" });
  }

  // check if password matches
  const isPasswordMatch = await existingUser.matchPassword(password);
  if (!isPasswordMatch) {
    return res.status(400).json({ message: "Invalid password" });
  }

  const token = generateToken(existingUser._id);

  res.status(200).json({
    token,
    user: {
      id: existingUser._id,
      username: existingUser.username,
      email: existingUser.email,
      profilePicture: existingUser.profilePicture,
    },
  });
  try {
  } catch (error) {
    console.error('Internal server error:', error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
