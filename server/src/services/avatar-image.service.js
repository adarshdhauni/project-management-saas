import imageProcessingService from "./image-processing.service";

const processAvatar = (fileBuffer) =>
  imageProcessingService.processSquareImage(fileBuffer);

const avatarImageService = { processAvatar };

export default avatarImageService;