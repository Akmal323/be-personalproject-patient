const express = require("express");
const router = express.Router();
const Patient = require("../models/Patient");
const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");

// Public routes

router.post("/register", async (req, res) => {
  const { nama, alamat, telepon, riwayatPenyakit } = req.body;

  try {
    if (!nama || !alamat || !telepon || !riwayatPenyakit) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const patient = new Patient({
      nama,
      alamat,
      telepon,
      riwayatPenyakit,
    });

    await patient.save();

    res.status(201).json({ message: "Patient registered successfully", patient });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/search/:patientId", async (req, res) => {
  try {
    const patient = await Patient.findOne({ patientId: req.params.patientId });
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json(patient);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Admin only routes
router.get("/", auth, checkRole(["admin"]), async (req, res) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });
    res.json(patients);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id", auth, checkRole(["admin"]), async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json(patient);
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ message: "Patient not found" });
    }
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id", auth, checkRole(["admin"]), async (req, res) => {
  const { nama, alamat, telepon, riwayatPenyakit } = req.body;

  try {
    let patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    if (nama) patient.nama = nama;
    if (alamat) patient.alamat = alamat;
    if (telepon) patient.telepon = telepon;
    if (riwayatPenyakit) patient.riwayatPenyakit = riwayatPenyakit;

    await patient.save();

    res.json({ message: "Patient updated successfully", patient });
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ message: "Patient not found" });
    }
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", auth, checkRole(["admin"]), async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    await patient.deleteOne();

    res.json({ message: "Patient deleted successfully" });
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ message: "Patient not found" });
    }
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
