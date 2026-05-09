import { BoundingBox } from "./bounding-box";

export interface Detection {
  class: string;
  confidence: number;
  bbox: BoundingBox;
}
