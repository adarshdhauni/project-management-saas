import MediaCleanup from "../models/media-cleanup.model.js";
import cloudinaryService from "./cloudinary.service.js";

const enqueue = (publicId, session) => {
  if (!publicId) return;
  return MediaCleanup.updateOne(
    { publicId },
    { $setOnInsert: { publicId } },
    { upsert: true, session },
  );
};

const discardUpload = async (publicId) => {
  if (!publicId) return;
  try {
    const result = await cloudinaryService.deleteImage(publicId);
    if (["ok", "not found"].includes(result?.result)) return;
  } catch {
    // Persist a retry when the provider is unavailable.
  }
  try {
    await enqueue(publicId);
  } catch {
    console.error("Could not queue failed upload cleanup.");
  }
};

const processOne = async () => {
  const lease = new Date(Date.now() + 5 * 60 * 1000);
  const job = await MediaCleanup.findOneAndUpdate({
    nextAttemptAt: { $lte: new Date() },
    $or: [{ leaseUntil: null }, { leaseUntil: { $lte: new Date() } }],
  }, { $set: { leaseUntil: lease }, $inc: { attempts: 1 } }, { returnDocument: "after" });
  if (!job) return false;
  try {
    const result = await cloudinaryService.deleteImage(job.publicId);
    if (!["ok", "not found"].includes(result?.result)) throw new Error("Image deletion failed.");
    await MediaCleanup.deleteOne({ _id: job._id, leaseUntil: lease });
  } catch {
    const delay = Math.min(24 * 60 * 60 * 1000, 60_000 * 2 ** Math.min(job.attempts, 11));
    await MediaCleanup.updateOne({ _id: job._id, leaseUntil: lease }, {
      $set: { leaseUntil: null, nextAttemptAt: new Date(Date.now() + delay) },
    });
    console.error("Media cleanup will be retried.", job._id.toString());
  }
  return true;
};

export default { enqueue, discardUpload, processOne };
