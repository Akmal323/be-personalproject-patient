const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  patientId: {
    type: String,
    required: false,
    unique: true,
  },
  nama: {
    type: String,
    required: true,
  },
  alamat: {
    type: String,
    required: true,
  },
  telepon: {
    type: String,
    required: true,
  },
  riwayatPenyakit: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

patientSchema.pre("save", async function (next) {
  if (!this.patientId) {
    try {
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const datePrefix = `P-${year}${month}${day}-`;

      const count = await this.constructor.countDocuments({
        patientId: { $regex: `^${datePrefix}` },
      });

      const sequence = count + 1;
      this.patientId = `${datePrefix}${String(sequence).padStart(4, "0")}`;
      next();
    } catch (err) {
      return next(err);
    }
  } else {
    next();
  }
});

module.exports = mongoose.model("Patient", patientSchema);
