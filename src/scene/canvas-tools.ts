const ditherPattern = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function getDither(x: number, y: number) {
  return ditherPattern[(y % 4) * 4 + (x % 4)] / 16;
}

export function createContext(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.imageSmoothingEnabled = false;
  return context;
}

export function readColor(hex: string) {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

export function mixColors(first: number[], second: number[], amount: number) {
  return first.map((channel, index) =>
    Math.round(channel + (second[index] - channel) * amount)
  );
}

export function paintPixels(
  context: CanvasRenderingContext2D,
  getPixel: (x: number, y: number) => number[] | null
) {
  const { width, height } = context.canvas;
  const image = context.createImageData(width, height);

  Array.from({ length: width * height }, (_, index) => index).forEach(
    (index) => {
      const pixel = getPixel(index % width, Math.floor(index / width));
      if (pixel) image.data.set([...pixel, 255].slice(0, 4), index * 4);
    }
  );
  context.putImageData(image, 0, 0);
}

export function tintImage(
  image: CanvasImageSource,
  width: number,
  height: number,
  color: string,
  strength: number
) {
  const context = createContext(width, height);
  context.drawImage(image, 0, 0);
  context.globalCompositeOperation = "source-atop";
  context.globalAlpha = strength;
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
  return context.canvas;
}
