import dotenv from "dotenv";

dotenv.config();

const required = ["MONGODB_URI", "JWT_SECRET", "OTP_SECRET"];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

if (process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must contain at least 32 characters.");
}

if (process.env.OTP_SECRET.length < 32) {
  throw new Error("OTP_SECRET must contain at least 32 characters.");
}

const emailProvider = process.env.EMAIL_PROVIDER ?? "console";
if (!["console", "brevo"].includes(emailProvider)) {
  throw new Error('EMAIL_PROVIDER must be either "console" or "brevo".');
}

if (emailProvider === "console" && process.env.NODE_ENV === "production") {
  throw new Error(
    "EMAIL_PROVIDER=console is not allowed in production. Configure a real email provider.",
  );
}

if (emailProvider === "brevo") {
  for (const key of ["BREVO_API_KEY", "BREVO_SENDER_EMAIL"]) {
    if (!process.env[key]) {
      throw new Error(
        `Missing required environment variable for Brevo: ${key}`,
      );
    }
  }
}

const llmProvider = process.env.LLM_PROVIDER ?? "openai";
if (!["openai"].includes(llmProvider)) {
  throw new Error(
    'LLM_PROVIDER must be "openai" for the OpenAI-compatible adapter.',
  );
}
for (const key of ["LLM_API_KEY", "LLM_MODEL"]) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const llmTimeoutMs = Number(process.env.LLM_TIMEOUT_MS ?? 90000);
const llmMaxTokens = Number(process.env.LLM_MAX_TOKENS ?? 4000);
if (!Number.isFinite(llmTimeoutMs) || llmTimeoutMs <= 0) {
  throw new Error("LLM_TIMEOUT_MS must be a positive number.");
}
if (!Number.isInteger(llmMaxTokens) || llmMaxTokens <= 0) {
  throw new Error("LLM_MAX_TOKENS must be a positive integer.");
}

const frontendOrigins = (
  process.env.FRONTEND_ORIGINS ?? "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProduction: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT ?? 5000),
  mongodbUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  otpSecret: process.env.OTP_SECRET,
  jwtTtlSeconds: Number(process.env.JWT_TTL_SECONDS ?? 604800),
  jwtIssuer: "designmind-api",
  jwtAudience: "designmind-client",
  cookieName: "designmind_access_token",
  cookieSameSite:
    process.env.COOKIE_SAME_SITE ??
    (process.env.NODE_ENV === "production" ? "none" : "lax"),
  frontendOrigins,
  emailProvider,
  brevoApiKey: process.env.BREVO_API_KEY,
  brevoSenderEmail: process.env.BREVO_SENDER_EMAIL,
  brevoSenderName: process.env.BREVO_SENDER_NAME ?? "DesignMind",
  otpTtlMinutes: Number(process.env.OTP_TTL_MINUTES ?? 10),
  otpMaxAttempts: Number(process.env.OTP_MAX_ATTEMPTS ?? 5),
  otpResendCooldownSeconds: Number(
    process.env.OTP_RESEND_COOLDOWN_SECONDS ?? 60,
  ),
  llmProvider,
  llmApiKey: process.env.LLM_API_KEY,
  llmModel: process.env.LLM_MODEL,
  llmBaseUrl: (process.env.LLM_BASE_URL ?? "https://api.openai.com/v1").replace(
    /\/$/,
    "",
  ),
  llmTimeoutMs,
  llmMaxTokens,
});
