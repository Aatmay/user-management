const mongoose = require("mongoose");
require("dotenv").config();
const User = require("./models/User");

async function runIndexTests() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB!");

    // Clear existing data
    await User.deleteMany({});
    console.log("🗑️ Cleared existing users!");

    // Insert sample data
    await User.insertMany([
      {
        name: "Aatmay Gadgil",
        email: "aatmay@gmail.com",
        age: 20,
        hobbies: ["coding", "reading"],
        bio: "Full stack developer from Mumbai",
        userId: "user001"
      },
      {
        name: "Rahul Sharma",
        email: "rahul@gmail.com",
        age: 25,
        hobbies: ["gaming", "cooking"],
        bio: "Software engineer who loves travel",
        userId: "user002"
      },
      {
        name: "Priya Patel",
        email: "priya@gmail.com",
        age: 22,
        hobbies: ["reading", "painting"],
        bio: "Designer and creative thinker",
        userId: "user003"
      },
      {
        name: "Amit Kumar",
        email: "amit@gmail.com",
        age: 30,
        hobbies: ["coding", "gaming"],
        bio: "Backend developer with 5 years experience",
        userId: "user004"
      },
      {
        name: "Sneha Joshi",
        email: "sneha@gmail.com",
        age: 28,
        hobbies: ["cooking", "reading"],
        bio: "Data scientist and machine learning enthusiast",
        userId: "user005"
      }
    ]);
    console.log("✅ Sample data inserted!");

    // Test 1: Single field index on name
    console.log("\n📊 Test 1: Single Field Index on name");
    const test1 = await User.find({ name: "Aatmay Gadgil" })
      .explain("executionStats");
    console.log("Keys Examined:", test1.executionStats.totalKeysExamined);
    console.log("Docs Examined:", test1.executionStats.totalDocsExamined);
    console.log("Execution Time:", test1.executionStats.executionTimeMillis, "ms");

    // Test 2: Compound index on email and age
    console.log("\n📊 Test 2: Compound Index on email and age");
    const test2 = await User.find({ email: "rahul@gmail.com", age: 25 })
      .explain("executionStats");
    console.log("Keys Examined:", test2.executionStats.totalKeysExamined);
    console.log("Docs Examined:", test2.executionStats.totalDocsExamined);
    console.log("Execution Time:", test2.executionStats.executionTimeMillis, "ms");

    // Test 3: Multikey index on hobbies
    console.log("\n📊 Test 3: Multikey Index on hobbies");
    const test3 = await User.find({ hobbies: "coding" })
      .explain("executionStats");
    console.log("Keys Examined:", test3.executionStats.totalKeysExamined);
    console.log("Docs Examined:", test3.executionStats.totalDocsExamined);
    console.log("Execution Time:", test3.executionStats.executionTimeMillis, "ms");

    // Test 4: Text index on bio
    console.log("\n📊 Test 4: Text Index on bio");
    const test4 = await User.find({ $text: { $search: "developer" } })
      .explain("executionStats");
    console.log("Keys Examined:", test4.executionStats.totalKeysExamined);
    console.log("Docs Examined:", test4.executionStats.totalDocsExamined);
    console.log("Execution Time:", test4.executionStats.executionTimeMillis, "ms");

    console.log("\n✅ All index tests completed!");
    mongoose.disconnect();

  } catch (err) {
    console.log("❌ Error:", err.message);
    mongoose.disconnect();
  }
}

runIndexTests();