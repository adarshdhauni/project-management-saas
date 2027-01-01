import crypto from "node:crypto";

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import env from "../config/env.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      minLength: 2,
      maxLength: 50,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      lowercase: true,
    },
    password: { type: String, required: true, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    pendingEmail: { type: String, select: false },
    emailVerificationHash: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    avatar: { type: String },
    avatarPublicId: { type: String },
  },
  { timestamps: true, versionKey: false },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  const hashedPassword = await bcrypt.hash(this.password, env.BCRYPT_SALT_ROUNDS);
  this.password = hashedPassword;
});

userSchema.methods.comparePassword = async function (password) {
  if (!password || !this.password) {
    throw new Error("Password or stored password hash is missing.");
  }

  return bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function (sessionId) {
  return jwt.sign(
    { sub: this._id.toString(), email: this.email, sid: sessionId.toString() },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: env.ACCESS_TOKEN_EXPIRES_IN,
    },
  );
};

userSchema.methods.generateRefreshToken = function (sessionId) {
  return jwt.sign(
    {
      sub: this._id.toString(),
      sid: sessionId.toString(),
      jti: crypto.randomUUID(),
    },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.REFRESH_TOKEN_EXPIRES_IN },
  );
};

const User = mongoose.model("User", userSchema);

export default User;
