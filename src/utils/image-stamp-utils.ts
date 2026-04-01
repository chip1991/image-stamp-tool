import { StampConfig, PresetPosition, ImageFile } from '@/types/image-stamp';

const STORAGE_KEYS = {
  STAMP_DATA: 'image-stamp-tool:stamp-data',
  STAMP_CONFIG: 'image-stamp-tool:stamp-config',
};

export interface StoredStampData {
  base64: string;
  name: string;
  width: number;
  height: number;
}

/**
 * 将File对象转换为Base64字符串
 */
export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * 将Base64字符串转换为HTMLImageElement
 */
export async function base64ToImage(base64: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = base64;
  });
}

/**
 * 保存印章数据到本地存储
 */
export async function saveStampToStorage(file: File, image: HTMLImageElement): Promise<void> {
  try {
    const base64 = await fileToBase64(file);
    const data: StoredStampData = {
      base64,
      name: file.name,
      width: image.width,
      height: image.height,
    };
    localStorage.setItem(STORAGE_KEYS.STAMP_DATA, JSON.stringify(data));
  } catch (error) {
    console.error('保存印章到本地存储失败:', error);
  }
}

/**
 * 从本地存储加载印章数据
 */
export async function loadStampFromStorage(): Promise<{
  base64: string;
  name: string;
  image: HTMLImageElement;
} | null> {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.STAMP_DATA);
    if (!stored) return null;

    const data: StoredStampData = JSON.parse(stored);
    const image = await base64ToImage(data.base64);
    return {
      base64: data.base64,
      name: data.name,
      image,
    };
  } catch (error) {
    console.error('从本地存储加载印章失败:', error);
    return null;
  }
}

/**
 * 保存印章配置到本地存储
 */
export function saveStampConfigToStorage(config: StampConfig): void {
  try {
    localStorage.setItem(STORAGE_KEYS.STAMP_CONFIG, JSON.stringify(config));
  } catch (error) {
    console.error('保存印章配置到本地存储失败:', error);
  }
}

/**
 * 从本地存储加载印章配置
 */
export function loadStampConfigFromStorage(): StampConfig | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.STAMP_CONFIG);
    if (!stored) return null;
    return JSON.parse(stored);
  } catch (error) {
    console.error('从本地存储加载印章配置失败:', error);
    return null;
  }
}

/**
 * 清除本地存储的印章数据
 */
export function clearStampFromStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.STAMP_DATA);
    localStorage.removeItem(STORAGE_KEYS.STAMP_CONFIG);
  } catch (error) {
    console.error('清除本地存储印章数据失败:', error);
  }
}

export interface ProcessedImage {
  id: string;
  name: string;
  blob: Blob;
  url: string;
}

export const STAMP_PRESETS = {
  'top-left': '左上',
  'top-right': '右上',
  'bottom-left': '左下',
  'bottom-right': '右下',
  'center': '居中',
};

export const MAX_IMAGES = 1000;
export const MAX_STAMP_SIZE = 5 * 1024 * 1024;
export const BATCH_SIZE = 50;
export const MAX_BATCH_TEXTS = 2000;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ACCEPTED_STAMP_TYPES = ['image/png'];

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function createImageFile(file: File): ImageFile {
  return {
    id: generateId(),
    file,
    previewUrl: URL.createObjectURL(file),
    name: file.name,
    size: file.size,
  };
}

export function revokeImageUrls(images: ImageFile[]): void {
  images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
}

export function revokeProcessedImageUrls(images: ProcessedImage[]): void {
  images.forEach((img) => URL.revokeObjectURL(img.url));
}

export function calculatePresetPosition(
  preset: PresetPosition,
  imageWidth: number,
  imageHeight: number,
  stampWidth: number,
  stampHeight: number,
  padding: number = 20
): { x: number; y: number } {
  switch (preset) {
    case 'top-left':
      return { x: padding, y: padding };
    case 'top-right':
      return { x: imageWidth - stampWidth - padding, y: padding };
    case 'bottom-left':
      return { x: padding, y: imageHeight - stampHeight - padding };
    case 'bottom-right':
      return { x: imageWidth - stampWidth - padding, y: imageHeight - stampHeight - padding };
    case 'center':
      return { x: (imageWidth - stampWidth) / 2, y: (imageHeight - stampHeight) / 2 };
    default:
      return { x: padding, y: padding };
  }
}

export async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.crossOrigin = 'anonymous';
    img.src = src;
  });
}

export async function processSingleImage(
  imageFile: ImageFile,
  stampImage: HTMLImageElement,
  config: StampConfig
): Promise<ProcessedImage> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('无法创建Canvas上下文');
  }

  const sourceImage = await loadImage(imageFile.previewUrl);
  
  canvas.width = sourceImage.width;
  canvas.height = sourceImage.height;
  
  ctx.drawImage(sourceImage, 0, 0);
  
  ctx.globalAlpha = config.opacity;
  ctx.drawImage(
    stampImage,
    config.x,
    config.y,
    config.width,
    config.height
  );
  
  ctx.globalAlpha = 1;

  // 一律使用JPEG格式以获得更好的压缩效果
  const mimeType = 'image/jpeg';
  const quality = 0.85;

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          throw new Error('无法生成图片Blob');
        }
        const url = URL.createObjectURL(blob);
        
        // 更新文件名为.jpg扩展名
        const baseName = getBaseFilename(imageFile.name);
        const newName = `${baseName}.jpg`;
        
        resolve({
          id: imageFile.id,
          name: newName,
          blob,
          url,
        });
      },
      mimeType,
      quality
    );
  });
}

export async function processSingleImageWithText(
  imageFile: ImageFile,
  textWatermark: any,
  config: StampConfig
): Promise<ProcessedImage> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('无法创建Canvas上下文');
  }

  const sourceImage = await loadImage(imageFile.previewUrl);
  
  canvas.width = sourceImage.width;
  canvas.height = sourceImage.height;
  
  ctx.drawImage(sourceImage, 0, 0);
  
  ctx.globalAlpha = config.opacity;
  ctx.font = `${textWatermark.fontSize}px ${textWatermark.font}`;
  ctx.fillStyle = textWatermark.color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    textWatermark.text,
    config.x,
    config.y
  );
  
  ctx.globalAlpha = 1;

  // 一律使用JPEG格式以获得更好的压缩效果
  const mimeType = 'image/jpeg';
  const quality = 0.85;

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          throw new Error('无法生成图片Blob');
        }
        const url = URL.createObjectURL(blob);
        
        // 更新文件名为.jpg扩展名
        const baseName = getBaseFilename(imageFile.name);
        const newName = `${baseName}_${textWatermark.text.replace(/[^a-zA-Z0-9]/g, '_')}.jpg`;
        
        resolve({
          id: generateId(),
          name: newName,
          blob,
          url,
        });
      },
      mimeType,
      quality
    );
  });
}

export async function processBatchTextWatermark(
  imageFile: ImageFile,
  textWatermark: any,
  allWatermarks: any[],
  onProgress: (current: number, total: number) => void
): Promise<ProcessedImage[]> {
  console.log('processBatchTextWatermark - textWatermark:', textWatermark);
  console.log('processBatchTextWatermark - batchTexts:', textWatermark.batchTexts);
  console.log('processBatchTextWatermark - batchTexts.length:', textWatermark.batchTexts?.length);
  
  if (!textWatermark.isBatch || !textWatermark.batchTexts) {
    throw new Error('不是批量文字水印');
  }

  const results: ProcessedImage[] = [];
  const total = textWatermark.batchTexts.length;

  for (let i = 0; i < total; i++) {
    const text = textWatermark.batchTexts[i];
    const processedImage = await processImageWithAllWatermarks(
      imageFile,
      allWatermarks,
      textWatermark.id,
      text
    );
    results.push(processedImage);
    onProgress(i + 1, total);
    
    // 每处理100张图片休息50ms，避免浏览器崩溃
    if (i % 100 === 0) {
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  }

  return results;
}

async function processImageWithAllWatermarks(
  imageFile: ImageFile,
  watermarks: any[],
  batchWatermarkId: string,
  batchText: string
): Promise<ProcessedImage> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('无法创建Canvas上下文');
  }

  const sourceImage = await loadImage(imageFile.previewUrl);
  
  canvas.width = sourceImage.width;
  canvas.height = sourceImage.height;
  
  ctx.drawImage(sourceImage, 0, 0);
  
  // 绘制所有水印
  for (const watermark of watermarks) {
    ctx.globalAlpha = watermark.config.opacity;
    
    if (watermark.type === 'image') {
      // 绘制图片水印
      const watermarkImg = await loadImage(watermark.previewUrl);
      ctx.drawImage(
        watermarkImg,
        watermark.config.x,
        watermark.config.y,
        watermark.config.width,
        watermark.config.height
      );
    } else if (watermark.type === 'text') {
      // 绘制文字水印
      const text = watermark.id === batchWatermarkId ? batchText : watermark.text;
      ctx.font = `${watermark.fontSize}px ${watermark.font}`;
      ctx.fillStyle = watermark.color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(
        text,
        watermark.config.x,
        watermark.config.y
      );
    }
    
    ctx.globalAlpha = 1;
  }

  // 一律使用JPEG格式以获得更好的压缩效果
  const mimeType = 'image/jpeg';
  const quality = 0.85;

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          throw new Error('无法生成图片Blob');
        }
        const url = URL.createObjectURL(blob);
        
        // 更新文件名为.jpg扩展名，添加序号确保唯一性
        const baseName = getBaseFilename(imageFile.name);
        const timestamp = Date.now();
        const randomSuffix = Math.random().toString(36).substring(2, 8);
        const safeBatchText = batchText.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_');
        const newName = `${baseName}_${safeBatchText}_${timestamp}_${randomSuffix}.jpg`;
        
        console.log('生成文件名:', newName);
        
        resolve({
          id: generateId(),
          name: newName,
          blob,
          url,
        });
      },
      mimeType,
      quality
    );
  });
}

export async function processImagesBatch(
  images: ImageFile[],
  stampImage: HTMLImageElement,
  config: StampConfig,
  onProgress: (current: number, total: number) => void
): Promise<ProcessedImage[]> {
  const results: ProcessedImage[] = [];
  const total = images.length;
  
  for (let i = 0; i < total; i += BATCH_SIZE) {
    const batch = images.slice(i, i + BATCH_SIZE);
    const batchPromises = batch.map((img) => processSingleImage(img, stampImage, config));
    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);
    onProgress(Math.min(i + BATCH_SIZE, total), total);
    
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  
  return results;
}

export function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  return lastDot !== -1 ? filename.substring(lastDot) : '';
}

export function getBaseFilename(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  return lastDot !== -1 ? filename.substring(0, lastDot) : filename;
}
