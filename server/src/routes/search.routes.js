import express from "express";
import { protect } from "../middlewares/protect.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import searchSchema from "../validators/search/search-validation.schema.js";
import searchController from "../controllers/search.contoller.js";

const router = express.Router();

router.get(
  "/",
  protect,
  validate({
    params: searchSchema,
  }),
  searchController.globalSearch,
);

export default router;
