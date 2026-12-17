import mongoose from "mongoose";

const ownerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true, collection: "owners" },
);

ownerSchema.index({ email: 1 }, { unique: true });

export default mongoose.models.Owner ?? mongoose.model("Owner", ownerSchema);
