import { Detection } from "./detection";

export interface AnalysisResult {
  filename: string;
  image_size: { width: number; height: number };
  model_used: string;
  inference_time_ms: number;
  detection_count: number;
  detections: Detection[];
}
