const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error: ", err));

const userRoutes = require("./routes/users");
const patientRoutes = require("./routes/patients");

app.use("/api/users", userRoutes);
app.use("/api/patients", patientRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to backend server");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
