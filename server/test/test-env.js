// Set isolated configuration before importing application modules.
Object.assign(process.env, {
  NODE_ENV: "test",
  MONGODB_URI: "mongodb://127.0.0.1:27017/taskflow_test",
  JWT_ACCESS_SECRET: "test-access-secret-000000000000000000000000",
  JWT_REFRESH_SECRET: "test-refresh-secret-00000000000000000000000",
  ACCESS_TOKEN_EXPIRES_IN: "15m",
  REFRESH_TOKEN_EXPIRES_IN: "7d",
  CLIENT_URL: "http://localhost:5173",
  RESEND_API_KEY: "test",
  CLOUDINARY_CLOUD_NAME: "test",
  CLOUDINARY_API_KEY: "test",
  CLOUDINARY_API_SECRET: "test",
  BCRYPT_SALT_ROUNDS: "10",
});
