import mongoose from "mongoose";

const pgListingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Owner",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    area: { type: String, required: true, trim: true, maxlength: 100 },
    rent: { type: Number, required: true, min: 1 },
    gender: {
      type: String,
      required: true,
      enum: ["For women", "For men", "For everyone"],
    },
    facilities: {
      type: [String],
      default: [],
      validate: (values) => values.length <= 20,
    },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    imageIds: {
      type: [mongoose.Schema.Types.ObjectId],
      default: [],
      validate: (values) => values.length <= 3,
    },
  },
  { timestamps: true, collection: "pgListings" },
);

export default mongoose.models.PGListing ??
  mongoose.model("PGListing", pgListingSchema);
