import mongoose from "mongoose";

const diagramSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    diagram: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

diagramSchema.index({ owner: 1, updatedAt: -1 });
diagramSchema.index({ owner: 1, _id: 1 });

export const Diagram = mongoose.model("Diagram", diagramSchema);
