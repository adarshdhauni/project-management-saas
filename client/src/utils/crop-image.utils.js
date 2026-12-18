const createCroppedImage = (imageSrc, pixelCrop) => {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.decoding = "async";

    image.onload = () => {
      const { x, y, width, height } = pixelCrop;

      if (width <= 0 || height <= 0) {
        reject(new Error("Invalid crop dimensions."));
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);

      const context = canvas.getContext("2d");

      if (!context) {
        reject(new Error("Could not process the cropped image."));
        return;
      }

      context.drawImage(
        image,
        x,
        y,
        width,
        height,
        0,
        0,
        canvas.width,
        canvas.height,
      );

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Could not create the cropped image."));
            return;
          }

          resolve(blob);
        },
        "image/jpeg",
        0.92,
      );
    };

    image.onerror = () => {
      reject(new Error("Could not load the selected image."));
    };

    image.src = imageSrc;
  });
};

export default createCroppedImage;
