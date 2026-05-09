import { Detection } from "../response/detection";

export interface DetectionCanvasProps {
  imageURL: string;
  detections: Detection[];
}
