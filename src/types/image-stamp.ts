export interface ImageFile {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  size: number;
}

export interface StampConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
  rotation: number;
}

export enum ProcessingState {
  idle = "idle",
  processing = "processing",
  completed = "completed",
  error = "error",
}

export enum PresetPosition {
  "top-left" = "top-left",
  "top-right" = "top-right",
  "bottom-left" = "bottom-left",
  "bottom-right" = "bottom-right",
  "center" = "center",
}

export enum WatermarkType {
  IMAGE = "image",
  TEXT = "text",
}

export interface ImageWatermark {
  id: string;
  type: WatermarkType.IMAGE;
  file: File;
  previewUrl: string;
  name: string;
  config: StampConfig;
}

export interface TextWatermark {
  id: string;
  type: WatermarkType.TEXT;
  text: string;
  font: string;
  fontSize: number;
  color: string;
  config: StampConfig;
  isBatch?: boolean;
  batchTexts?: string[];
}

export type Watermark = ImageWatermark | TextWatermark;

export interface SingleImageState {
  mainImage: ImageFile | null;
  watermarks: Watermark[];
  selectedWatermarkId: string | null;
  batchTextWatermarkId: string | null;
}
