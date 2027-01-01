import activityService from "../services/activity.service.js";
import ApiResponse from "../utils/api-response.utils.js";
import asyncHandler from "../utils/async-handler.utils.js";

const getActivities = asyncHandler(async (req, res) => {
  const result = await activityService.getActivities(
    req.user._id,
    req.params.workspaceId,
    req.validatedQuery,
  );

  return res
    .status(200)
    .json(new ApiResponse(result, "Activities retrieved successfully."));
});

const activityController = { getActivities };

export default activityController;
