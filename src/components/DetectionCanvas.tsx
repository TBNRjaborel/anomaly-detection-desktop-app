import { DetectionCanvasProps } from "@/types/canvas/detection-canvas";
import { useEffect, useRef } from "react";

export default function DetectionCanvas({
  imageURL,
  detections,
}: DetectionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.src = imageURL;

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;

      ctx.drawImage(img, 0, 0);

      detections.forEach((det) => {
        const color = "#10b981";
        const { x, y, width, height } = det.bbox;

        // Bounding box
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, width, height);

        // Label
        const label = `${det.class} ${(det.confidence * 100).toFixed(0)}%`;
        ctx.font = "bold 16px sans-serif";
        const textWidth = ctx.measureText(label).width;

        ctx.fillStyle = color;
        ctx.fillRect(x, y - 24, textWidth + 12, 24);

        ctx.fillStyle = "white";
        ctx.fillText(label, x + 6, y - 6);
      });
    };
  }, [imageURL, detections]);

  return <canvas ref={canvasRef} className="h-full w-full object-contain" />;
}
