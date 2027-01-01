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

const userRepository = {
  findUserByEmail,
  findUserByEmailWithPassword,
  findUserById,
  createUser,
  updateUser,
  updatePasswordResetToken,
  findUserByPasswordResetToken,
  findUserByIdWithPassword,
};

export default userRepository;
