import User from "../models/user.model.js";

const findUserByEmail = (email, options = {}) => {
  return User.findOne({ email }, null, options);
};

const findUserByEmailWithPassword = (email, options = {}) => {
  return User.findOne({ email }, null, options).select("+password");
};

const findUserById = (id, options = {}) => {
  return User.findById(id, null, options);
};

const createUser = async (userData, options = {}) => {
  const [user] = await User.create([userData], options);

  return user;
};

const updateUser = (userId, updateData, options = {}) => {
  return User.findByIdAndUpdate(
    userId,
    { $set: updateData },
    {
      returnDocument: "after",
      runValidators: true,
      ...options,
    },
  );
};

const updatePasswordResetToken = (
  userId,
  hashedToken,
  passwordResetExpires,
  options = {},
) => {
  return User.findByIdAndUpdate(
    userId,
    {
      passwordResetToken: hashedToken,
      passwordResetExpires,
    },
    {
      returnDocument: "after",
      ...options,
    },
  );
};

const findUserByPasswordResetToken = (passwordResetToken, options = {}) => {
  return User.findOne(
    {
      passwordResetToken,
      passwordResetExpires: { $gt: new Date() },
    },
    null,
    options,
  );
};

const findUserByIdWithPassword = (id, options = {}) => {
  return User.findById(id, null, options).select("+password");
};

const setPendingEmail = (id, data) => User.findByIdAndUpdate(id, { $set: data });

const confirmPendingEmail = async (hash, options = {}) => {
  const filter = { emailVerificationHash: hash, emailVerificationExpires: { $gt: new Date() } };
  const pending = await User.findOne(filter, null, options).select("+pendingEmail");
  if (!pending?.pendingEmail) return null;
  return User.findOneAndUpdate(
    { ...filter, _id: pending._id },
    { $set: { email: pending.pendingEmail }, $unset: { pendingEmail: 1, emailVerificationHash: 1, emailVerificationExpires: 1 } },
    { ...options, returnDocument: "after" },
  );
};

const clearPendingEmail = (id, options = {}) => User.updateOne(
  { _id: id },
  { $unset: { pendingEmail: 1, emailVerificationHash: 1, emailVerificationExpires: 1 } },
  options,
);

const clearPasswordReset = (id, options = {}) => User.updateOne(
  { _id: id },
  { $unset: { passwordResetToken: 1, passwordResetExpires: 1 } },
  options,
);

const userRepository = {
  findUserByEmail,
  findUserByEmailWithPassword,
  findUserById,
  createUser,
  updateUser,
  updatePasswordResetToken,
  findUserByPasswordResetToken,
  findUserByIdWithPassword,
  setPendingEmail,
  confirmPendingEmail,
  clearPendingEmail,
  clearPasswordReset,
};

export default userRepository;
