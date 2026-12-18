import imageProcessingService from "./image-processing.service";

const processLogo = (fileBuffer) =>
  imageProcessingService.processSquareImage(fileBuffer);

const workspaceLogoImageService = { processLogo };

export default workspaceLogoImageService;