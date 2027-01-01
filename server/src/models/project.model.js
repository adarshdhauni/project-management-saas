import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minLength: 3,
      maxLength: 100,
    },
    description: { type: String, trim: true, maxLength: 500 },
    color: {
      type: String,
      trim: true,
      enum: [
        "blue",
        "green",
        "yellow",
        "orange",
        "red",
        "purple",
        "pink",
        "cyan",
      ],
    },
    icon: {
      type: String,
      trim: true,
      enum: [
        "folder-kanban",
        "layout-dashboard",
        "check-square",
        "code",
        "rocket",
        "briefcase",
        "shopping-bag",
        "calendar",
        "users",
        "message-square",
        "bar-chart",
        "globe",
        "smartphone",
      ],
    },
    archivedAt: {
      type: Date,
      default: null,
    },
    taskOrderRevision: { type: Number, default: 0, select: false },
    mutationRevision: { type: Number, default: 0, select: false },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

projectSchema.index(
  {
    workspace: 1,
    name: 1,
  },
  {
    unique: true,
  },
);

const Project = mongoose.model("Project", projectSchema);

export default Project;
