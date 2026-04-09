const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

// ✅ MOVE THIS TO THE TOP — before mongoose.connect
const User = require("./models/User");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ Connected to MongoDB!");
    await User.syncIndexes(); // ✅ Now User is defined when this runs
    console.log("✅ Indexes synced!");
  })
  .catch((err) => console.log("❌ Connection error:", err));

// =====================
// CRUD ROUTES
// =====================

// POST - Create a new user
app.post("/users", async (req, res) => {
  try {
    const { name, email, age, userId, hobbies, bio } = req.body;

    // ✅ Convert hobbies "Coding, Reading" string → ["Coding", "Reading"]
    const hobbiesArray = typeof hobbies === "string"
      ? hobbies.split(",").map(h => h.trim()).filter(Boolean)
      : hobbies || [];

    const user = new User({ name, email, age, userId, hobbies: hobbiesArray, bio });
    await user.save();
    res.status(201).json({ message: "User created successfully!", user });
  } catch (err) {
    if (err.code === 11000) {
      // ✅ Friendly duplicate key error
      const field = Object.keys(err.keyValue)[0];
      res.status(400).json({ message: `${field} already exists!` });
    } else {
      res.status(400).json({ message: err.message });
    }
  }
});

// GET - Get all users
app.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json({ message: "Users retrieved successfully!", count: users.length, users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET - Get single user by ID
app.get("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found!" });
    res.status(200).json({ message: "User retrieved successfully!", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT - Update user by ID
app.put("/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ message: "User not found!" });
    res.status(200).json({ message: "User updated successfully!", user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE - Delete user by ID
app.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found!" });
    res.status(200).json({ message: "User deleted successfully!", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// =====================
// QUERYING & FILTERING
// =====================

// Search users by name
app.get("/users/search/name", async (req, res) => {
  try {
    const { name } = req.query;
    const users = await User.find({ name: { $regex: name, $options: "i" } });
    res.status(200).json({ message: "Search results", count: users.length, users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Filter by email and age
app.get("/users/filter/query", async (req, res) => {
  try {
    const { email, age } = req.query;
    const filter = {};
    if (email) filter.email = email;
    if (age) filter.age = Number(age);
    const users = await User.find(filter);
    res.status(200).json({ message: "Filtered results", count: users.length, users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Find users by hobbies
app.get("/users/filter/hobbies", async (req, res) => {
  try {
    const { hobby } = req.query;
    const users = await User.find({ hobbies: hobby });
    res.status(200).json({ message: "Users with hobby", count: users.length, users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Text search on bio
app.get("/users/search/bio", async (req, res) => {
  try {
    const { text } = req.query;
    const users = await User.find({ $text: { $search: text } });
    res.status(200).json({ message: "Text search results", count: users.length, users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
if (require.main === module) {
    app.listen(3000, () => {
      console.log("Server running at http://localhost:3000");
    });
  }
  
  module.exports = app;