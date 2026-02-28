const mongoose = require("mongoose");
const User = require("./models/User");
require("dotenv").config();

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    await User.deleteMany({});

    const users = [{ username: "admin", password: "admin123", role: "admin" }];

    for (let userData of users) {
      const user = new User(userData);
      await user.save();
      console.log(`User ${userData.username} created with role ${userData.role}`);
    }

    console.log("Seeding complete");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedUsers();
