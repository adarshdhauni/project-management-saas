import userService from "../services/user.service.js";
import ApiResponse from "../utils/api-response.utils.js";
import asyncHandler from "../utils/async-handler.utils.js";

const updateUser = asyncHandler(async (req, res) => {
  const updatedUser = await userService.updateUser(req.user._id, req.body);

  return res
    .status(200)
    .json(new ApiResponse(updatedUser, "User updated successfully."));
});

const uploadAvatar = asyncHandler(async (req, res) => {
  const updatedUser = await userService.uploadAvatar(
    req.user._id,
    req.file?.buffer,
  );

  return res
    .status(200)
    .json(new ApiResponse(updatedUser, "Avatar updated successfully."));
});

const removeAvatar = asyncHandler(async (req, res) => {
  const updatedUser = await userService.removeAvatar(req.user._id);

  return res
    .status(200)
    .json(new ApiResponse(updatedUser, "Avatar removed successfully."));
});

const changePassword = asyncHandler(async (req, res) => {
  await userService.changePassword(req.user._id, req.body);

  return res
    .status(200)
    .json(new ApiResponse(null, "Password updated successfully."));
});

const verifyEmail = asyncHandler(async (req, res) => {
  await userService.verifyEmail(req.body.token);
  return res.status(200).json(new ApiResponse(null, "Email address verified. Please sign in again."));
});

const userController = {
  updateUser,
  uploadAvatar,
  removeAvatar,
  changePassword,
  verifyEmail,
};

export default userController;
