import searchService from "../services/search.service.js";
import ApiResponse from "../utils/api-response.utils.js";
import asyncHandler from "../utils/async-handler.utils.js";

const globalSearch = asyncHandler(async (req, res) => {
  const results = await searchService.globalSearch(req.user._id, req.validatedQuery.q);

  return res
    .status(200)
    .json(new ApiResponse(results, "Search results retrieved successfully."));
});

const searchController = {
  globalSearch,
};

export default searchController
