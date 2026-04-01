import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';

export interface WatermarkProps {
  /** The content of watermark */
  content?: string | string[];
  /** Width of watermark content */
  width?: number;
  /** Height of watermark content */
  height?: number;
  /** The spacing between watermarks */
  gap?: [number, number];
  /** The offset of the watermark from the top-left corner */
  offset?: [number, number];
  /** Rotate angle of watermark */
  rotate?: number;
  /** Font style */
  font?: {
    color?: string;
    fontSize?: number;
    fontWeight?: number | string;
    fontFamily?: string;
    textAlign?: 'left' | 'center' | 'right';
  };
  /** Z-index of the watermark */
  zIndex?: number;
  /** The content to be wrapped */
  children?: React.ReactNode;
  className?: string;
}

const BaseWatermark: React.FC<WatermarkProps> = ({
  content = 'Trae Admin',
  width = 120,
  height = 64,
  gap = [100, 100],
  offset = [gap[0] / 2, gap[1] / 2],
  rotate = -22,
  font = {},
  zIndex = 9,
  children,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [base64Url, setBase64Url] = useState('');

  const {
    color = 'rgba(0,0,0,0.15)',
    fontSize = 16,
    fontWeight = 'normal',
    fontFamily = 'sans-serif',
    textAlign = 'center',
  } = font;

  useEffect(() => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const ratio = window.devicePixelRatio || 1;

    const canvasWidth = (gap[0] + width) * ratio;
    const canvasHeight = (gap[1] + height) * ratio;
    const canvasOffsetLeft = offset[0] * ratio;
    const canvasOffsetTop = offset[1] * ratio;

    canvas.setAttribute('width', `${canvasWidth}px`);
    canvas.setAttribute('height', `${canvasHeight}px`);

    if (ctx) {
      // Rotate the canvas
      ctx.translate(canvasOffsetLeft, canvasOffsetTop);
      ctx.rotate((Math.PI / 180) * Number(rotate));
      ctx.translate(-canvasOffsetLeft, -canvasOffsetTop);

      // Text style
      ctx.font = `${fontWeight} ${fontSize * ratio}px ${fontFamily}`;
      ctx.fillStyle = color;
      ctx.textAlign = textAlign;
      ctx.textBaseline = 'middle';

      // Draw text
      const contents = Array.isArray(content) ? content : [content];
      contents?.forEach((item, index) => {
         ctx.fillText(item, canvasOffsetLeft, canvasOffsetTop + index * (fontSize * ratio + 10));
      });
    }

    setBase64Url(canvas.toDataURL());
  }, [content, width, height, gap, offset, rotate, font, color, fontSize, fontWeight, fontFamily, textAlign]);

  return (
    <div ref={containerRef} className={cn("relative h-full w-full overflow-hidden", className)}>
      {children}
      <div
        className="pointer-events-none absolute inset-0 bg-repeat"
        style={{
          zIndex,
          backgroundImage: `url('${base64Url}')`,
          backgroundSize: `${gap[0] + width}px ${gap[1] + height}px`,
        }}
      />
    </div>
  );
};

export const Watermark = React.memo(BaseWatermark);
