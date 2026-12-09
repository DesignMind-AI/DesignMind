import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import diagramRoutes from "./routes/diagram.routes.js";
import { apiLimiter } from "./middlewares/rate-limiters.js";
import { errorHandler, notFoundHandler } from "./middlewares/error-handler.js";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1); // Required behind platforms such as Render/Vercel proxies.
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // No Origin header is common for health checks and server-to-server requests.
      if (!origin || env.frontendOrigins.includes(origin))
        return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
if (!env.isProduction) app.use(morgan("dev"));

app.get("/api/v1/health", (req, res) => {
  res
    .status(200)
    .json({ success: true, status: "ok", service: "designmind-api" });
});

app.use("/api/v1", apiLimiter);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/diagrams", diagramRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
