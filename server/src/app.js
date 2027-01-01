import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";

import env from "./config/env.js";
import errorHandler from "./middlewares/error-handler.middleware.js";
import rateLimiter from "./middlewares/rate-limiter.middleware..js";
import authRoutes from "./routes/auth.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import projectRoutes from "./routes/project.routes.js";
import searchRoutes from "./routes/search.routes.js";
import taskRoutes from "./routes/task.routes.js";
import userRoutes from "./routes/user.routes.js";
import workspaceRoutes from "./routes/workspace.routes.js";
import ApiError from "./utils/api-error.utils.js";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());

const allowedOrigins = [
  new URL(env.CLIENT_URL).origin,
  ...(env.NODE_ENV === "production" ? [] : ["http://localhost:5173", "http://localhost:4173"]),
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new ApiError(403, "Origin not allowed."));
    },
    credentials: true,
  }),
);

app.use(compression());

app.use(express.json({ limit: "10kb" }));

app.use(express.urlencoded({ extended: true, limit: "10kb" }));

app.use(cookieParser());

if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(rateLimiter);

const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});
app.use([
  "/api/v1/auth/login",
  "/api/v1/auth/register",
  "/api/v1/auth/forgot-password",
  "/api/v1/auth/reset-password",
  "/api/v1/users/me",
  "/api/v1/users/change-password",
  "/api/v1/users/verify-email",
], sensitiveLimiter);
app.use("/api/v1/auth/refresh-token", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
}));

// A non-simple header prevents cross-site forms from submitting cookie-authenticated
// requests. Cross-origin JavaScript must also pass the CORS allowlist above.
app.use((req, res, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("X-Taskflow-Request") !== "1") {
    return next(new ApiError(403, "Request verification failed."));
  }
  next();
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/workspaces", workspaceRoutes);
app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/tasks", taskRoutes);
app.use("/api/v1/comments", commentRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/search", searchRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Project Management SaaS API is running.",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "OK",
  });
});

app.use((req, res, next) => {
  next(new ApiError(404, "Invalid route, please try again!"));
});

app.use(errorHandler);

export default app;
