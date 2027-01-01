import mongoose from "mongoose";

const schema = new mongoose.Schema({
  publicId: { type: String, required: true, unique: true },
  nextAttemptAt: { type: Date, default: Date.now, index: true },
  leaseUntil: { type: Date, default: null },
  attempts: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model("MediaCleanup", schema);
