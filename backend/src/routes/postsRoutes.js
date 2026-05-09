import express from "express";

import cloudinary from "../lib/cloudinary.js";
import Post from "../models/Post.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

// create post
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, caption, image, rating } = req.body;
    if (!title || !caption || !image || !rating) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const uploadedImage = await cloudinary.uploader.upload(image);
    const uploadedImageUrl = uploadedImage.secure_url;

    const newPost = new Post({
      title,
      caption,
      image: uploadedImageUrl,
      rating,
      userId: req.user._id,
    });

    await newPost.save();
    res.status(201).json(newPost);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const posts = await Post.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    console.error(error, 'Error getting posts');
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;

