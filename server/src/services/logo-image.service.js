import imageProcessingService from "./imageProcessing.service.js";

const processLogo = (fileBuffer) =>
  imageProcessingService.processSquareImage(fileBuffer);

const workspaceLogoImageService = { processLogo };

export default workspaceLogoImageService;