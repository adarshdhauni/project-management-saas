import express from "express";

import searchController from "../controllers/search.controller.js";
import { protect } from "../middlewares/protect.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import searchSchema from "../validators/search/search-validation.schema.js";

const router = express.Router();

router.get(
  "/",
  protect,
  validate({
    query: searchSchema,
  }),
  searchController.globalSearch,
);

export default router;
