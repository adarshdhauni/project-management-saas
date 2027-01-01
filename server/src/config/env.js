import dotenv from "dotenv";
import ms from "ms";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(["development", "production", "test"]),

  MONGODB_URI: z.string().min(1),

  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),

  RESEND_API_KEY: z.string().min(1),

  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),

  ACCESS_TOKEN_EXPIRES_IN: z.string().regex(/^[1-9]\d*(ms|s|m|h|d|w)$/),
  REFRESH_TOKEN_EXPIRES_IN: z.string().regex(/^[1-9]\d*(ms|s|m|h|d|w)$/),

  CLIENT_URL: z.url(),

  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
}).refine((env) => env.JWT_ACCESS_SECRET !== env.JWT_REFRESH_SECRET, {
  message: "Access and refresh secrets must differ.",
}).refine((env) => ms(env.ACCESS_TOKEN_EXPIRES_IN) >= 1000 &&
  ms(env.REFRESH_TOKEN_EXPIRES_IN) >= 1000, {
  message: "Token lifetimes must be at least one second.",
});

const env = envSchema.parse(process.env);

export default env;
