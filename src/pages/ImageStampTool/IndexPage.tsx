import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import {
  Upload,
  Trash2,
  Image as ImageIcon,
  Settings,
  Download,
  Play,
  X,
  CheckCircle2,
  AlertCircle,
  Move,
} from 'lucide-react';

import {
  WatermarkType,
  ImageWatermark,
  TextWatermark,
  SingleImageState,
} from '@/types/image-stamp';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Slider } from '@/components/ui/Slider';
import { Label } from '@/components/ui/Label';
import { ScrollArea } from '@/components/ui/ScrollArea';
import { Space } from '@/components/ui/Space';

import {
  ImageFile,
  StampConfig,
  ProcessingState,
  PresetPosition,
} from '@/types/image-stamp';

import {
  ProcessedImage,
  createImageFile,
  revokeImageUrls,
  revokeProcessedImageUrls,
  calculatePresetPosition,
  loadImage,
  processImagesBatch,
  formatFileSize,
  generateId,
  getBaseFilename,
  MAX_IMAGES,
  MAX_STAMP_SIZE,
  ACCEPTED_IMAGE_TYPES,
  ACCEPTED_STAMP_TYPES,
  STAMP_PRESETS,
  saveStampToStorage,
  loadStampFromStorage,
  saveStampConfigToStorage,
  loadStampConfigFromStorage,
  clearStampFromStorage,
} from '@/utils/image-stamp-utils';

/**
 * 图片印章工具主组件
 * iOS风格设计 - 遵循Apple Human Interface Guidelines
 */
const ImageStampTool: React.FC = () => {
  // 模式状态
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  
  // 批量处理状态
  const [images, setImages] = useState<ImageFile[]>([]);
  const [stampFile, setStampFile] = useState<File | null>(null);
  const [stampImage, setStampImage] = useState<HTMLImageElement | null>(null);
  const [stampPreviewUrl, setStampPreviewUrl] = useState<string | null>(null);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [processedImages, setProcessedImages] = useState<ProcessedImage[]>([]);
  const [processingState, setProcessingState] = useState<ProcessingState>(ProcessingState.idle);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [stampConfig, setStampConfig] = useState<StampConfig>(() => {
    const savedConfig = loadStampConfigFromStorage();
    return savedConfig || {
      x: 20,
      y: 20,
      width: 150,
      height: 150,
      opacity: 0.8,
      rotation: 0,
    };
  });
  
  // 单图处理状态
  const [singleImageState, setSingleImageState] = useState<SingleImageState>({
    mainImage: null,
    watermarks: [],
    selectedWatermarkId: null,
    batchTextWatermarkId: null,
  });
  
  // 系统字体列表
  const [systemFonts, setSystemFonts] = useState<string[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewImageRef = useRef<HTMLImageElement | null>(null);
  
  // 拖拽状态
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [draggedWatermarkId, setDraggedWatermarkId] = useState<string | null>(null);

  const selectedImage = images.find((img) => img.id === selectedImageId);

  /**
   * 组件初始化时从本地存储加载印章
   */
  useEffect(() => {
    const loadSavedStamp = async () => {
      const saved = await loadStampFromStorage();
      if (saved) {
        setStampPreviewUrl(saved.base64);
        setStampImage(saved.image);
        const aspectRatio = saved.image.width / saved.image.height;
        setStampConfig((prev) => ({
          ...prev,
          width: prev.width || 150,
          height: (prev.width || 150) / aspectRatio,
        }));
      }
    };
    loadSavedStamp();
  }, []);
  
  /**
   * 获取系统字体列表
   */
  useEffect(() => {
    const getSystemFonts = async () => {
      try {
        // 使用FontFaceSet API获取所有可用字体
        if ('fonts' in document) {
          await document.fonts.ready;
          const fonts = Array.from(document.fonts.values()).map(font => font.family);
          
          // 添加一些常用字体作为备选
          const commonFonts = [
            'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Courier New',
            'Comic Sans MS', 'Brush Script MT', 'Lucida Handwriting', 'Segoe Script', 'cursive'
          ];
          
          // 合并并去重
          const allFonts = [...new Set([...commonFonts, ...fonts])].sort();
          setSystemFonts(allFonts);
        } else {
          // 浏览器不支持FontFaceSet API时使用默认字体列表
          setSystemFonts([
            'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Courier New',
            'Comic Sans MS', 'Brush Script MT', 'Lucida Handwriting', 'Segoe Script', 'cursive'
          ]);
        }
      } catch (error) {
        console.error('获取系统字体失败:', error);
        // 出错时使用默认字体列表
        setSystemFonts([
          'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Courier New',
          'Comic Sans MS', 'Brush Script MT', 'Lucida Handwriting', 'Segoe Script', 'cursive'
        ]);
      }
    };
    
    getSystemFonts();
  }, []);

  useEffect(() => {
    return () => {
      revokeImageUrls(images);
      revokeProcessedImageUrls(processedImages);
    };
  }, []);

  useEffect(() => {
    if (images.length > 0 && !selectedImageId) {
      setSelectedImageId(images[0].id);
    }
  }, [images, selectedImageId]);

  useEffect(() => {
    renderPreview();
  }, [selectedImage, stampImage, stampConfig, mode, singleImageState.mainImage, singleImageState.watermarks]);

  /**
   * 监听窗口大小变化，重新渲染预览
   */
  useEffect(() => {
    const handleResize = () => {
      renderPreview();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [mode, selectedImage, stampImage, stampConfig, singleImageState.mainImage, singleImageState.watermarks]);

  /**
   * 处理鼠标按下事件 - 开始拖拽水印或点击删除按钮
   */
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (mode !== 'single' || !singleImageState.mainImage || singleImageState.watermarks.length === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // 计算缩放比例
    const img = new Image();
    img.src = singleImageState.mainImage.previewUrl;
    const scaleX = canvas.width / img.width;
    const scaleY = canvas.height / img.height;

    // 检查是否点击到了删除按钮
    for (let i = singleImageState.watermarks.length - 1; i >= 0; i--) {
      const watermark = singleImageState.watermarks[i];
      if (watermark.id === singleImageState.selectedWatermarkId) {
        const x = watermark.config.x * scaleX;
        const y = watermark.config.y * scaleY;
        
        // 删除按钮区域：左上角 20x20 像素
        const deleteButtonX = x - 12;
        const deleteButtonY = y - 12;
        const deleteButtonSize = 20;
        
        if (mouseX >= deleteButtonX && mouseX <= deleteButtonX + deleteButtonSize && 
            mouseY >= deleteButtonY && mouseY <= deleteButtonY + deleteButtonSize) {
          // 点击了删除按钮
          setSingleImageState(prev => {
            const updatedWatermarks = prev.watermarks.filter(w => w.id !== watermark.id);
            const isBatchWatermark = watermark.type === WatermarkType.TEXT && (watermark as TextWatermark).isBatch;
            return {
              ...prev,
              watermarks: updatedWatermarks,
              selectedWatermarkId: updatedWatermarks.length > 0 ? updatedWatermarks[0].id : null,
              batchTextWatermarkId: isBatchWatermark ? null : prev.batchTextWatermarkId,
            };
          });
          return;
        }
        break;
      }
    }

    // 检查是否点击到了水印
    for (let i = singleImageState.watermarks.length - 1; i >= 0; i--) {
      const watermark = singleImageState.watermarks[i];
      const x = watermark.config.x * scaleX;
      const y = watermark.config.y * scaleY;
      const width = watermark.config.width * scaleX;
      const height = watermark.config.height * scaleY;

      if (mouseX >= x && mouseX <= x + width && mouseY >= y && mouseY <= y + height) {
        setIsDragging(true);
        setDraggedWatermarkId(watermark.id);
        setDragStart({ x: mouseX - x, y: mouseY - y });
        setSingleImageState(prev => ({
          ...prev,
          selectedWatermarkId: watermark.id
        }));
        break;
      }
    }
  };

  /**
   * 处理鼠标移动事件 - 拖拽水印
   */
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !draggedWatermarkId || mode !== 'single' || !singleImageState.mainImage) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // 计算缩放比例
    const img = new Image();
    img.src = singleImageState.mainImage.previewUrl;
    const scaleX = canvas.width / img.width;
    const scaleY = canvas.height / img.height;

    // 计算新的水印位置
    const newX = (mouseX - dragStart.x) / scaleX;
    const newY = (mouseY - dragStart.y) / scaleY;

    // 更新水印位置
    setSingleImageState(prev => ({
      ...prev,
      watermarks: prev.watermarks.map(watermark =>
        watermark.id === draggedWatermarkId
          ? { ...watermark, config: { ...watermark.config, x: newX, y: newY } }
          : watermark
      )
    }));
  };

  /**
   * 处理鼠标释放事件 - 结束拖拽
   */
  const handleMouseUp = () => {
    setIsDragging(false);
    setDraggedWatermarkId(null);
  };

  /**
   * 处理鼠标离开事件 - 结束拖拽
   */
  const handleMouseLeave = () => {
    setIsDragging(false);
    setDraggedWatermarkId(null);
  };

  /**
   * 印章配置变化时保存到本地存储
   */
  useEffect(() => {
    saveStampConfigToStorage(stampConfig);
  }, [stampConfig]);

  /**
   * 处理图片文件上传
   */
  const onImagesDrop = useCallback((acceptedFiles: File[]) => {
    const newImages = acceptedFiles
      .filter((file) => ACCEPTED_IMAGE_TYPES.includes(file.type))
      .map(createImageFile);

    setImages((prev) => {
      const total = prev.length + newImages.length;
      if (total > MAX_IMAGES) {
        const remaining = MAX_IMAGES - prev.length;
        return [...prev, ...newImages.slice(0, remaining)];
      }
      return [...prev, ...newImages];
    });
    setError(null);
  }, []);

  const { getRootProps: getImageRootProps, getInputProps: getImageInputProps, isDragActive: isImageDragActive } =
    useDropzone({
      onDrop: onImagesDrop,
      accept: {
        'image/jpeg': ['.jpg', '.jpeg'],
        'image/png': ['.png'],
        'image/webp': ['.webp'],
      },
      multiple: true,
      maxFiles: MAX_IMAGES,
    });

  // 单图上传配置
  const onSingleImageDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file && ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      const imageFile = createImageFile(file);
      setSingleImageState(prev => ({
        ...prev,
        mainImage: imageFile
      }));
      setError(null);
    } else {
      setError('请上传JPG、PNG或WebP格式的图片');
    }
  }, []);

  const { getRootProps: getSingleImageRootProps, getInputProps: getSingleImageInputProps, isDragActive: isSingleImageDragActive } =
    useDropzone({
      onDrop: onSingleImageDrop,
      accept: {
        'image/jpeg': ['.jpg', '.jpeg'],
        'image/png': ['.png'],
        'image/webp': ['.webp'],
      },
      multiple: false,
      maxFiles: 1,
    });

  // 图片水印上传配置
  const onImageWatermarkDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file && ACCEPTED_STAMP_TYPES.includes(file.type)) {
      if (file.size > MAX_STAMP_SIZE) {
        setError('水印图片大小不能超过5MB');
        return;
      }

      const url = URL.createObjectURL(file);
      
      // 加载图片并计算宽高比
      const img = new Image();
      img.onload = () => {
        const aspectRatio = img.width / img.height;
        const imageWatermark: ImageWatermark = {
          id: generateId(),
          type: WatermarkType.IMAGE,
          file,
          previewUrl: url,
          name: file.name,
          config: {
            x: 20,
            y: 20,
            width: 150,
            height: 150 / aspectRatio,
            opacity: 0.8,
            rotation: 0,
          },
        };

        setSingleImageState(prev => ({
          ...prev,
          watermarks: [...prev.watermarks, imageWatermark],
          selectedWatermarkId: imageWatermark.id,
        }));
        setError(null);
      };
      img.src = url;
    } else {
      setError('请上传PNG格式的水印图片');
    }
  }, []);

  const { getRootProps: getImageWatermarkRootProps, getInputProps: getImageWatermarkInputProps } =
    useDropzone({
      onDrop: onImageWatermarkDrop,
      accept: {
        'image/png': ['.png'],
      },
      multiple: false,
      maxFiles: 1,
    });

  // 添加文字水印
  const addTextWatermark = () => {
    const textWatermark: TextWatermark = {
      id: generateId(),
      type: WatermarkType.TEXT,
      text: '水印文字',
      font: 'Arial',
      fontSize: 24,
      color: '#000000',
      config: {
        x: 20,
        y: 20,
        width: 200,
        height: 50,
        opacity: 0.8,
        rotation: 0,
      },
    };

    setSingleImageState(prev => ({
      ...prev,
      watermarks: [...prev.watermarks, textWatermark],
      selectedWatermarkId: textWatermark.id,
    }));
  };

  // 添加批量文字水印
  const addBatchTextWatermark = () => {
    // 检查是否已经存在批量文字水印
    const existingBatchWatermark = singleImageState.watermarks.find(
      w => w.type === WatermarkType.TEXT && (w as TextWatermark).isBatch
    );

    if (existingBatchWatermark) {
      setError('批量文字水印最多只能添加一个');
      return;
    }

    const batchTextWatermark: TextWatermark = {
      id: generateId(),
      type: WatermarkType.TEXT,
      text: '张三',
      font: 'Arial',
      fontSize: 24,
      color: '#000000',
      isBatch: true,
      batchTexts: ['张三', '李四', '王五'],
      config: {
        x: 20,
        y: 20,
        width: 200,
        height: 50,
        opacity: 0.8,
        rotation: 0,
      },
    };

    setSingleImageState(prev => ({
      ...prev,
      watermarks: [...prev.watermarks, batchTextWatermark],
      selectedWatermarkId: batchTextWatermark.id,
      batchTextWatermarkId: batchTextWatermark.id,
    }));
  };

  // 处理下载
  const handleDownload = async () => {
    if (!singleImageState.mainImage) return;

    // 检查是否存在批量文字水印
    const batchWatermark = singleImageState.watermarks.find(
      w => w.type === WatermarkType.TEXT && (w as TextWatermark).isBatch
    ) as TextWatermark;

    if (batchWatermark && batchWatermark.batchTexts && batchWatermark.batchTexts.length > 0) {
      // 处理批量文字水印
      console.log('批量文字水印内容:', batchWatermark.batchTexts);
      console.log('批量文字水印数量:', batchWatermark.batchTexts.length);
      
      setProcessingState(ProcessingState.processing);
      setProgress(0);
      setError(null);

      try {
        const { saveAs } = await import('file-saver');
        const JSZip = (await import('jszip')).default;
        const { processBatchTextWatermark } = await import('@/utils/image-stamp-utils');

        const results = await processBatchTextWatermark(
          singleImageState.mainImage,
          batchWatermark,
          singleImageState.watermarks,
          (current, total) => {
            const pct = Math.round((current / total) * 100);
            setProgress(pct);
            setProgressText(`正在处理 ${current}/${total} 张图片...`);
          }
        );
        
        console.log('生成的图片数量:', results.length);
        console.log('生成的图片文件名:', results.map(img => img.name));

        // 创建ZIP文件
        const zip = new JSZip();
        results.forEach((img) => {
          zip.file(img.name, img.blob);
        });

        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(content, 'batch-stamped-images.zip');

        setProcessingState(ProcessingState.completed);
        setProgressText(`处理完成！共 ${results.length} 张图片`);
        
        // 3秒后重置处理状态
        setTimeout(() => {
          setProcessingState(ProcessingState.idle);
          setProgress(0);
          setProgressText('');
        }, 3000);
      } catch (err) {
        console.error('Processing error:', err);
        setProcessingState(ProcessingState.error);
        setError(err instanceof Error ? err.message : '处理过程中发生未知错误');
      }
    } else {
      // 处理普通下载（单张图片）
      setProcessingState(ProcessingState.processing);
      setProgress(0);
      setProgressText('正在处理图片...');
      setError(null);

      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          throw new Error('无法创建Canvas上下文');
        }

        const sourceImage = new Image();
        sourceImage.onload = () => {
          // 更新进度
          setProgress(30);
          setProgressText('正在绘制图片...');
          
          canvas.width = sourceImage.width;
          canvas.height = sourceImage.height;
          
          ctx.drawImage(sourceImage, 0, 0);

          let processedWatermarks = 0;
          const totalWatermarks = singleImageState.watermarks.length;

          // 绘制所有水印
          singleImageState.watermarks.forEach((watermark) => {
            if (watermark.type === WatermarkType.IMAGE) {
              const watermarkImg = new Image();
              watermarkImg.onload = () => {
                ctx.globalAlpha = watermark.config.opacity;
                ctx.drawImage(
                  watermarkImg,
                  watermark.config.x,
                  watermark.config.y,
                  watermark.config.width,
                  watermark.config.height
                );
                ctx.globalAlpha = 1;
                
                processedWatermarks++;
                const progress = 30 + Math.round((processedWatermarks / totalWatermarks) * 60);
                setProgress(progress);
                setProgressText(`正在绘制水印 ${processedWatermarks}/${totalWatermarks}...`);
                
                // 当所有水印绘制完成后下载
                if (processedWatermarks === totalWatermarks) {
                  downloadCanvas(canvas);
                }
              };
              watermarkImg.src = watermark.previewUrl;
            } else if (watermark.type === WatermarkType.TEXT) {
              ctx.globalAlpha = watermark.config.opacity;
              ctx.font = `${watermark.fontSize}px ${watermark.font}`;
              ctx.fillStyle = watermark.color;
              ctx.textAlign = 'left';
              ctx.textBaseline = 'top';
              ctx.fillText(
                watermark.text,
                watermark.config.x,
                watermark.config.y
              );
              ctx.globalAlpha = 1;
              
              processedWatermarks++;
              const progress = 30 + Math.round((processedWatermarks / totalWatermarks) * 60);
              setProgress(progress);
              setProgressText(`正在绘制水印 ${processedWatermarks}/${totalWatermarks}...`);
              
              // 当所有水印绘制完成后下载
              if (processedWatermarks === totalWatermarks) {
                downloadCanvas(canvas);
              }
            }
          });

          // 如果没有水印，直接下载
          if (totalWatermarks === 0) {
            setProgress(90);
            downloadCanvas(canvas);
          }
        };
        sourceImage.src = singleImageState.mainImage.previewUrl;

        const downloadCanvas = (canvas: HTMLCanvasElement) => {
          setProgress(90);
          setProgressText('正在生成图片...');
          
          canvas.toBlob((blob) => {
            if (!blob) {
              throw new Error('无法生成图片Blob');
            }
            setProgress(100);
            setProgressText('处理完成！');
            
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${getBaseFilename(singleImageState.mainImage!.name)}.jpg`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            setProcessingState(ProcessingState.completed);
            
            // 3秒后重置处理状态
            setTimeout(() => {
              setProcessingState(ProcessingState.idle);
              setProgress(0);
              setProgressText('');
            }, 3000);
          }, 'image/jpeg', 0.85);
        };
      } catch (err) {
        console.error('Processing error:', err);
        setProcessingState(ProcessingState.error);
        setError(err instanceof Error ? err.message : '处理过程中发生未知错误');
      }
    }
  };

  /**
   * 处理印章文件上传
   */
  const onStampDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file && ACCEPTED_STAMP_TYPES.includes(file.type)) {
      if (file.size > MAX_STAMP_SIZE) {
        setError('印章图片大小不能超过5MB');
        return;
      }

      if (stampFile) {
        if (stampPreviewUrl) {
          URL.revokeObjectURL(stampPreviewUrl);
        }
      }

      setStampFile(file);
      const url = URL.createObjectURL(file);
      setStampPreviewUrl(url);

      loadImage(url).then((img) => {
        setStampImage(img);
        const aspectRatio = img.width / img.height;
        setStampConfig((prev) => ({
          ...prev,
          width: 150,
          height: 150 / aspectRatio,
        }));
        saveStampToStorage(file, img);
      });
      setError(null);
    } else {
      setError('请上传PNG格式的印章图片');
    }
  }, [stampFile, stampPreviewUrl]);

  const { getRootProps: getStampRootProps, getInputProps: getStampInputProps, isDragActive: isStampDragActive } =
    useDropzone({
      onDrop: onStampDrop,
      accept: {
        'image/png': ['.png'],
      },
      multiple: false,
      maxFiles: 1,
    });

  /**
   * 删除图片
   */
  const removeImage = (id: string) => {
    setImages((prev) => {
      const toRemove = prev.find((img) => img.id === id);
      if (toRemove) {
        URL.revokeObjectURL(toRemove.previewUrl);
      }
      const filtered = prev.filter((img) => img.id !== id);
      if (selectedImageId === id && filtered.length > 0) {
        setSelectedImageId(filtered[0].id);
      } else if (filtered.length === 0) {
        setSelectedImageId(null);
      }
      return filtered;
    });
  };

  /**
   * 清空所有图片
   */
  const clearAllImages = () => {
    revokeImageUrls(images);
    setImages([]);
    setSelectedImageId(null);
  };

  /**
   * 移除印章
   */
  const removeStamp = () => {
    if (stampPreviewUrl) {
      URL.revokeObjectURL(stampPreviewUrl);
    }
    setStampFile(null);
    setStampImage(null);
    setStampPreviewUrl(null);
    clearStampFromStorage();
  };

  /**
   * 渲染预览
   */
  const renderPreview = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 获取父容器的尺寸
    const parent = canvas.parentElement;
    if (!parent) return;

    // 留一点内边距
    const padding = 20;
    const parentWidth = parent.clientWidth - padding * 2;
    const parentHeight = parent.clientHeight - padding * 2;

    if (mode === 'batch') {
      // 批量处理模式预览
      if (!selectedImage) {
        canvas.width = parentWidth;
        canvas.height = parentHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      const img = new Image();
      img.onload = () => {
        previewImageRef.current = img;

        // 根据父容器尺寸计算图片显示尺寸
        let width = img.width;
        let height = img.height;

        if (width > parentWidth || height > parentHeight) {
          const scale = Math.min(parentWidth / width, parentHeight / height);
          width = width * scale;
          height = height * scale;
        }

        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(img, 0, 0, width, height);

        if (stampImage) {
          const scaleX = width / img.width;
          const scaleY = height / img.height;

          ctx.globalAlpha = stampConfig.opacity;
          ctx.drawImage(
            stampImage,
            stampConfig.x * scaleX,
            stampConfig.y * scaleY,
            stampConfig.width * scaleX,
            stampConfig.height * scaleY
          );
          ctx.globalAlpha = 1;
        }
      };
      img.src = selectedImage.previewUrl;
    } else {
      // 单图处理模式预览
      if (!singleImageState.mainImage) {
        canvas.width = parentWidth;
        canvas.height = parentHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      const img = new Image();
      img.onload = () => {
        // 根据父容器尺寸计算图片显示尺寸
        let width = img.width;
        let height = img.height;

        if (width > parentWidth || height > parentHeight) {
          const scale = Math.min(parentWidth / width, parentHeight / height);
          width = width * scale;
          height = height * scale;
        }

        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(img, 0, 0, width, height);

        // 渲染所有水印
        const scaleX = width / img.width;
        const scaleY = height / img.height;

        singleImageState.watermarks.forEach((watermark) => {
          const x = watermark.config.x * scaleX;
          const y = watermark.config.y * scaleY;
          const w = watermark.config.width * scaleX;
          const h = watermark.config.height * scaleY;

          if (watermark.type === WatermarkType.IMAGE) {
            // 渲染图片水印
            const watermarkImg = new Image();
            watermarkImg.onload = () => {
              ctx.globalAlpha = watermark.config.opacity;
              ctx.drawImage(
                watermarkImg,
                x,
                y,
                w,
                h
              );
              ctx.globalAlpha = 1;
              
              // 如果是选中的水印，绘制蓝色边框和删除按钮
              if (watermark.id === singleImageState.selectedWatermarkId) {
                // 绘制蓝色边框
                ctx.strokeStyle = '#007AFF';
                ctx.lineWidth = 2;
                ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
                
                // 绘制删除按钮
                const deleteButtonX = x - 12;
                const deleteButtonY = y - 12;
                const deleteButtonSize = 20;
                
                // 绘制按钮背景
                ctx.fillStyle = '#FF3B30';
                ctx.beginPath();
                ctx.arc(deleteButtonX + deleteButtonSize / 2, deleteButtonY + deleteButtonSize / 2, deleteButtonSize / 2, 0, Math.PI * 2);
                ctx.fill();
                
                // 绘制白色X符号
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(deleteButtonX + 5, deleteButtonY + 5);
                ctx.lineTo(deleteButtonX + 15, deleteButtonY + 15);
                ctx.moveTo(deleteButtonX + 15, deleteButtonY + 5);
                ctx.lineTo(deleteButtonX + 5, deleteButtonY + 15);
                ctx.stroke();
              }
            };
            watermarkImg.src = watermark.previewUrl;
          } else if (watermark.type === WatermarkType.TEXT) {
            // 渲染文字水印
            ctx.globalAlpha = watermark.config.opacity;
            ctx.font = `${watermark.fontSize}px ${watermark.font}`;
            ctx.fillStyle = watermark.color;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(
              watermark.text,
              x,
              y
            );
            ctx.globalAlpha = 1;
            
            // 如果是选中的水印，绘制蓝色边框和删除按钮
            if (watermark.id === singleImageState.selectedWatermarkId) {
              // 绘制蓝色边框
              ctx.strokeStyle = '#007AFF';
              ctx.lineWidth = 2;
              ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
              
              // 绘制删除按钮
              const deleteButtonX = x - 12;
              const deleteButtonY = y - 12;
              const deleteButtonSize = 20;
              
              // 绘制按钮背景
              ctx.fillStyle = '#FF3B30';
              ctx.beginPath();
              ctx.arc(deleteButtonX + deleteButtonSize / 2, deleteButtonY + deleteButtonSize / 2, deleteButtonSize / 2, 0, Math.PI * 2);
              ctx.fill();
              
              // 绘制白色X符号
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(deleteButtonX + 5, deleteButtonY + 5);
              ctx.lineTo(deleteButtonX + 15, deleteButtonY + 15);
              ctx.moveTo(deleteButtonX + 15, deleteButtonY + 5);
              ctx.lineTo(deleteButtonX + 5, deleteButtonY + 15);
              ctx.stroke();
            }
          }
        });
      };
      img.src = singleImageState.mainImage.previewUrl;
    }
  };

  /**
   * 处理预设位置
   */
  const handlePresetPosition = (preset: PresetPosition) => {
    if (!selectedImage || !stampImage) return;

    const img = previewImageRef.current;
    if (!img) return;

    const pos = calculatePresetPosition(
      preset,
      img.width,
      img.height,
      stampConfig.width,
      stampConfig.height
    );

    setStampConfig((prev) => ({
      ...prev,
      x: pos.x,
      y: pos.y,
    }));
  };

  /**
   * 处理印章大小变化
   */
  const handleStampSizeChange = (value: number) => {
    if (!stampImage) return;
    const aspectRatio = stampImage.width / stampImage.height;
    setStampConfig((prev) => ({
      ...prev,
      width: value,
      height: value / aspectRatio,
    }));
  };

  /**
   * 开始处理图片
   */
  const startProcessing = async () => {
    if (images.length === 0 || !stampImage) return;

    setProcessingState(ProcessingState.processing);
    setProgress(0);
    setError(null);
    setProcessedImages([]);

    try {
      const results = await processImagesBatch(
        images,
        stampImage,
        stampConfig,
        (current, total) => {
          const pct = Math.round((current / total) * 100);
          setProgress(pct);
          setProgressText(`正在处理 ${current}/${total} 张图片...`);
        }
      );

      setProcessedImages(results);
      setProcessingState(ProcessingState.completed);
      setProgressText(`处理完成！共 ${results.length} 张图片`);
    } catch (err) {
      console.error('Processing error:', err);
      setProcessingState(ProcessingState.error);
      setError(err instanceof Error ? err.message : '处理过程中发生未知错误');
    }
  };

  /**
   * 下载所有处理后的图片
   */
  const downloadAll = async () => {
    if (processedImages.length === 0) return;

    const zip = new JSZip();
    processedImages.forEach((img) => {
      zip.file(`stamped_${img.name}`, img.blob);
    });

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'stamped-images.zip');
  };

  /**
   * 重置工具
   */
  const resetTool = () => {
    revokeImageUrls(images);
    revokeProcessedImageUrls(processedImages);
    if (stampPreviewUrl) {
      URL.revokeObjectURL(stampPreviewUrl);
    }

    setImages([]);
    setStampFile(null);
    setStampImage(null);
    setStampPreviewUrl(null);
    setSelectedImageId(null);
    setProcessedImages([]);
    setProcessingState(ProcessingState.idle);
    setProgress(0);
    setProgressText('');
    setError(null);
    const defaultConfig = {
      x: 20,
      y: 20,
      width: 150,
      height: 150,
      opacity: 0.8,
      rotation: 0,
    };
    setStampConfig(defaultConfig);
    clearStampFromStorage();
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-[#F2F2F7] dark:bg-[#000000]">
      {/* iOS风格导航栏 */}
      <div className="flex items-center justify-between px-6 py-4 bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border-b border-[#C6C6C8] dark:border-[#38383A]">
        <div className="flex items-center gap-3">
          <img 
            src="/logo.svg" 
            alt="Logo" 
            className="h-8 w-8 object-contain"
          />
          <h1 className="text-xl font-semibold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
            图片印章工具
          </h1>
        </div>
        <div className="flex items-center gap-6">
          {/* 胶囊式模式切换 */}
          <div className="flex bg-[#E5E5EA] dark:bg-[#38383A] rounded-full p-1">
            <button
              onClick={() => setMode('single')}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${mode === 'single' ? 'bg-white dark:bg-[#48484A] text-[#007AFF] dark:text-[#0A84FF] shadow-sm' : 'text-[#8E8E93] dark:text-[#8E8E93] hover:text-[#000000] dark:hover:text-[#FFFFFF]'}`}
            >
              单图处理
            </button>
            <button
              onClick={() => setMode('batch')}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${mode === 'batch' ? 'bg-white dark:bg-[#48484A] text-[#007AFF] dark:text-[#0A84FF] shadow-sm' : 'text-[#8E8E93] dark:text-[#8E8E93] hover:text-[#000000] dark:hover:text-[#FFFFFF]'}`}
            >
              批量处理
            </button>
          </div>
          <Button 
            variant="ghost" 
            onClick={resetTool}
            className="h-10 px-4 text-[#007AFF] dark:text-[#0A84FF] hover:bg-[#007AFF]/10 dark:hover:bg-[#0A84FF]/10 rounded-xl transition-colors"
          >
            重置
          </Button>
        </div>
      </div>

      {/* iOS风格内容区域 */}
      <div className="flex flex-1 overflow-hidden">
        {mode === 'batch' ? (
          /* 批量处理模式 */
          <>
            {/* 左侧 - 图片列表 */}
            <div className="w-80 border-r border-[#C6C6C8] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] flex flex-col">
              <div className="p-4 border-b border-[#C6C6C8] dark:border-[#38383A]">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold text-[#000000] dark:text-[#FFFFFF]">
                    图片列表
                  </h2>
                  <span className="text-sm font-medium text-[#007AFF] dark:text-[#0A84FF] bg-[#007AFF]/10 dark:bg-[#0A84FF]/10 px-3 py-1 rounded-full">
                    {images.length}/{MAX_IMAGES}
                  </span>
                </div>

                {/* iOS风格上传区域 */}
                <div
                  {...getImageRootProps()}
                  className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-all duration-300 ${
                    isImageDragActive 
                      ? 'border-[#007AFF] bg-[#007AFF]/5 dark:border-[#0A84FF] dark:bg-[#0A84FF]/5' 
                      : 'border-[#C6C6C8] hover:border-[#007AFF] dark:border-[#38383A] dark:hover:border-[#0A84FF]'
                  }`}
                >
                  <input {...getImageInputProps()} />
                  <Upload className="mx-auto h-8 w-8 text-[#8E8E93] dark:text-[#8E8E93] mb-2" />
                  <p className="text-sm text-[#8E8E93] dark:text-[#8E8E93]">
                    {isImageDragActive ? '松开上传图片' : '点击或拖拽上传'}
                  </p>
                  <p className="text-xs text-[#8E8E93] dark:text-[#8E8E93] mt-1">
                    JPG、PNG、WebP
                  </p>
                </div>
              </div>

              {images.length > 0 && (
                <div className="p-4 border-b border-[#C6C6C8] dark:border-[#38383A]">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={clearAllImages}
                    className="w-full h-9 text-[#FF3B30] dark:text-[#FF453A] hover:bg-[#FF3B30]/10 dark:hover:bg-[#FF453A]/10 rounded-xl"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    清空全部
                  </Button>
                </div>
              )}

              {/* iOS风格图片列表 */}
              <ScrollArea className="flex-1 min-h-0">
                <div className="p-4 space-y-2">
                  {images.map((img) => (
                    <div
                      key={img.id}
                      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                        selectedImageId === img.id
                          ? 'bg-[#007AFF]/10 dark:bg-[#0A84FF]/10 border border-[#007AFF] dark:border-[#0A84FF]'
                          : 'bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C]'
                      }`}
                      onClick={() => setSelectedImageId(img.id)}
                    >
                      <img
                        src={img.previewUrl}
                        alt={img.name}
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-[#000000] dark:text-[#FFFFFF]">
                          {img.name}
                        </p>
                        <p className="text-xs text-[#8E8E93] dark:text-[#8E8E93]">
                          {formatFileSize(img.size)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-[#8E8E93] hover:text-[#FF3B30] dark:hover:text-[#FF453A] hover:bg-[#FF3B30]/10 dark:hover:bg-[#FF453A]/10 rounded-lg"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage(img.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* 中间 - 预览区 */}
            <div className="flex-1 flex flex-col bg-[#F2F2F7] dark:bg-[#000000]">
              <div className="flex-1 flex items-center justify-center p-4">
                <div className="w-full h-full bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-lg flex flex-col">
                  <div className="flex-1 p-4 flex items-center justify-center">
                    <div className="relative bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-2xl overflow-hidden w-full h-full flex items-center justify-center">
                      {selectedImage ? (
                        <canvas
                          ref={canvasRef}
                          className="max-w-full max-h-full"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full w-full">
                          <ImageIcon className="h-12 w-12 text-[#8E8E93] dark:text-[#8E8E93] mb-3" />
                          <p className="text-[#8E8E93] dark:text-[#8E8E93]">
                            请先上传图片
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 底部操作栏 - iOS风格 */}
              <div className="bg-white/95 dark:bg-[#1C1C1E]/95 backdrop-blur-xl border-t border-[#C6C6C8] dark:border-[#38383A] p-6">
                {error && (
                  <div className="mb-4 flex items-center gap-3 p-4 rounded-xl bg-[#FF3B30]/10 dark:bg-[#FF453A]/10">
                    <AlertCircle className="h-5 w-5 text-[#FF3B30] dark:text-[#FF453A]" />
                    <span className="text-sm text-[#FF3B30] dark:text-[#FF453A] font-medium">
                      {error}
                    </span>
                  </div>
                )}

                {processingState !== ProcessingState.idle && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-[#000000] dark:text-[#FFFFFF]">
                        {processingState === ProcessingState.completed ? (
                          <span className="flex items-center text-[#34C759] dark:text-[#30D158]">
                            <CheckCircle2 className="mr-1.5 h-4 w-4" />
                            {progressText}
                          </span>
                        ) : (
                          progressText
                        )}
                      </span>
                      <span className="text-sm font-semibold text-[#007AFF] dark:text-[#0A84FF]">
                        {progress}%
                      </span>
                    </div>
                    <div className="h-2 bg-[#E5E5EA] dark:bg-[#38383A] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#007AFF] dark:bg-[#0A84FF] transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* iOS风格印章上传 */}
                    <div
                      {...getStampRootProps()}
                      className={`cursor-pointer rounded-xl border-2 border-dashed p-4 text-center transition-all duration-300 ${
                        isStampDragActive
                          ? 'border-[#007AFF] bg-[#007AFF]/5 dark:border-[#0A84FF] dark:bg-[#0A84FF]/5'
                          : 'border-[#C6C6C8] hover:border-[#007AFF] dark:border-[#38383A] dark:hover:border-[#0A84FF]'
                      }`}
                    >
                      <input {...getStampInputProps()} />
                      {stampPreviewUrl ? (
                        <div className="flex items-center gap-3">
                          <img
                            src={stampPreviewUrl}
                            alt="印章"
                            className="h-10 w-10 rounded-lg object-contain"
                          />
                          <span className="text-sm text-[#000000] dark:text-[#FFFFFF] font-medium">
                            {stampFile?.name}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-[#8E8E93] hover:text-[#FF3B30] dark:hover:text-[#FF453A] rounded-lg"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeStamp();
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Upload className="h-4 w-4 text-[#8E8E93] dark:text-[#8E8E93]" />
                          <span className="text-sm text-[#8E8E93] dark:text-[#8E8E93] font-medium">
                            上传印章 (PNG)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <Space size="middle">
                    {processingState === ProcessingState.completed ? (
                      <Button
                        onClick={downloadAll}
                        className="h-10 px-6 bg-[#007AFF] hover:bg-[#0071E7] dark:bg-[#0A84FF] dark:hover:bg-[#0077ED] text-white rounded-xl font-semibold transition-colors shadow-lg shadow-[#007AFF]/20 dark:shadow-[#0A84FF]/20"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        下载全部
                      </Button>
                    ) : (
                      <Button
                        onClick={startProcessing}
                        disabled={images.length === 0 || !stampImage || processingState === ProcessingState.processing}
                        loading={processingState === ProcessingState.processing}
                        className="h-10 px-6 bg-[#007AFF] hover:bg-[#0071E7] disabled:bg-[#8E8E93] dark:bg-[#0A84FF] dark:hover:bg-[#0077ED] dark:disabled:bg-[#38383A] text-white rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-[#007AFF]/20 dark:shadow-[#0A84FF]/20 disabled:shadow-none"
                      >
                        <Play className="h-4 w-4 mr-2" />
                        开始处理
                      </Button>
                    )}
                  </Space>
                </div>
              </div>
            </div>

            {/* 右侧 - 印章配置 */}
            <div className="w-96 border-l border-[#C6C6C8] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] flex flex-col">
              <div className="p-6 border-b border-[#C6C6C8] dark:border-[#38383A]">
                <h2 className="text-lg font-semibold text-[#000000] dark:text-[#FFFFFF] flex items-center">
                  <Settings className="mr-2 h-5 w-5 text-[#007AFF] dark:text-[#0A84FF]" />
                  印章配置
                </h2>
              </div>

              <ScrollArea className="flex-1 min-h-0">
                <div className="p-6 space-y-8">
                  {/* 预设位置 */}
                  <div>
                    <Label className="block text-sm font-semibold text-[#000000] dark:text-[#FFFFFF] mb-4">
                      预设位置
                    </Label>
                    <div className="grid grid-cols-3 gap-3">
                      {(Object.entries(STAMP_PRESETS) as [PresetPosition, string][]).map(([key, label]) => (
                        <Button
                          key={key}
                          variant="ghost"
                          size="sm"
                          onClick={() => handlePresetPosition(key)}
                          className="h-10 w-full bg-[#F2F2F7] hover:bg-[#E5E5EA] dark:bg-[#2C2C2E] dark:hover:bg-[#3A3A3C] text-[#000000] dark:text-[#FFFFFF] rounded-xl font-medium transition-colors"
                        >
                          {label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* 印章大小 */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-sm font-semibold text-[#000000] dark:text-[#FFFFFF]">
                        印章大小
                      </Label>
                      <span className="text-sm text-[#8E8E93] dark:text-[#8E8E93] font-mono">
                        {stampConfig.width.toFixed(0)}px
                      </span>
                    </div>
                    <div className="px-1">
                      <Slider
                        value={stampConfig.width}
                        min={50}
                        max={500}
                        step={1}
                        onChange={handleStampSizeChange}
                        disabled={!stampImage}
                      />
                    </div>
                  </div>

                  {/* 透明度 */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-sm font-semibold text-[#000000] dark:text-[#FFFFFF]">
                        透明度
                      </Label>
                      <span className="text-sm text-[#8E8E93] dark:text-[#8E893] font-mono">
                        {Math.round(stampConfig.opacity * 100)}%
                      </span>
                    </div>
                    <div className="px-1">
                      <Slider
                        value={stampConfig.opacity}
                        min={0}
                        max={1}
                        step={0.01}
                        onChange={(value) => setStampConfig((prev) => ({ ...prev, opacity: value }))}
                        disabled={!stampImage}
                      />
                    </div>
                  </div>

                  {/* 精确位置 */}
                  <div className="pt-4 border-t border-[#C6C6C8] dark:border-[#38383A]">
                    <Label className="flex items-center text-sm font-semibold text-[#000000] dark:text-[#FFFFFF] mb-4">
                      <Move className="mr-2 h-4 w-4 text-[#007AFF] dark:text-[#0A84FF]" />
                      精确位置
                    </Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="pos-x" className="text-xs text-[#8E8E93] dark:text-[#8E8E93] mb-2 block">
                          X 坐标
                        </Label>
                        <Input
                          id="pos-x"
                          type="number"
                          value={stampConfig.x}
                          onChange={(e) => setStampConfig((prev) => ({ ...prev, x: Number(e.target.value) }))}
                          disabled={!stampImage}
                          className="h-10 bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#C6C6C8] dark:border-[#38383A] rounded-xl text-[#000000] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <Label htmlFor="pos-y" className="text-xs text-[#8E8E93] dark:text-[#8E8E93] mb-2 block">
                          Y 坐标
                        </Label>
                        <Input
                          id="pos-y"
                          type="number"
                          value={stampConfig.y}
                          onChange={(e) => setStampConfig((prev) => ({ ...prev, y: Number(e.target.value) }))}
                          disabled={!stampImage}
                          className="h-10 bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#C6C6C8] dark:border-[#38383A] rounded-xl text-[#000000] dark:text-[#FFFFFF]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </div>
          </>
        ) : (
          /* 单图处理模式 */
          <>
            {/* 左侧 - 预览区（扩大） */}
            <div className="flex-1 flex flex-col bg-[#F2F2F7] dark:bg-[#000000]">
              <div className="flex-1 flex items-center justify-center p-4">
                <div className="w-full h-full bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-lg flex flex-col">
                  <div className="flex-1 p-4 flex items-center justify-center">
                    <div 
                      className={`relative bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-2xl overflow-hidden w-full h-full flex items-center justify-center transition-all duration-300`}
                    >
                      {singleImageState.mainImage ? (
                        <>
                          <canvas
                            ref={canvasRef}
                            className="max-w-full max-h-full cursor-pointer"
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseLeave}
                          />
                          <div className="absolute bottom-4 right-4">
                            <div {...getSingleImageRootProps()}>
                              <input {...getSingleImageInputProps()} />
                              <Button
                                variant="ghost"
                                size="sm"
                                className="bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-sm border border-[#C6C6C8] dark:border-[#38383A] hover:bg-white dark:hover:bg-[#1C1C1E] rounded-xl transition-colors"
                              >
                                <Upload className="h-4 w-4 mr-2" />
                                重新上传
                              </Button>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div 
                          {...getSingleImageRootProps()}
                          className={`w-full h-full flex flex-col items-center justify-center transition-all duration-300 ${
                            isSingleImageDragActive 
                              ? 'border-2 border-dashed border-[#007AFF] bg-[#007AFF]/5 dark:border-[#0A84FF] dark:bg-[#0A84FF]/5'
                              : 'cursor-pointer'
                          }`}
                        >
                          <input {...getSingleImageInputProps()} />
                          <Upload className="h-12 w-12 text-[#8E8E93] dark:text-[#8E8E93] mb-3" />
                          <p className="text-[#8E8E93] dark:text-[#8E8E93] text-center">
                            {isSingleImageDragActive ? '松开上传图片' : '点击或拖拽上传图片'}
                          </p>
                          <p className="text-xs text-[#8E8E93] dark:text-[#8E8E93] mt-1">
                            JPG、PNG、WebP
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 底部操作栏 */}
              <div className="bg-white/95 dark:bg-[#1C1C1E]/95 backdrop-blur-xl border-t border-[#C6C6C8] dark:border-[#38383A] p-6">
                {error && (
                  <div className="mb-4 flex items-center gap-3 p-4 rounded-xl bg-[#FF3B30]/10 dark:bg-[#FF453A]/10">
                    <AlertCircle className="h-5 w-5 text-[#FF3B30] dark:text-[#FF453A]" />
                    <span className="text-sm text-[#FF3B30] dark:text-[#FF453A] font-medium">
                      {error}
                    </span>
                  </div>
                )}

                {processingState !== ProcessingState.idle && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-[#000000] dark:text-[#FFFFFF]">
                        {processingState === ProcessingState.completed ? (
                          <span className="flex items-center text-[#34C759] dark:text-[#30D158]">
                            <CheckCircle2 className="mr-1.5 h-4 w-4" />
                            {progressText}
                          </span>
                        ) : (
                          progressText
                        )}
                      </span>
                      <span className="text-sm font-semibold text-[#007AFF] dark:text-[#0A84FF]">
                        {progress}%
                      </span>
                    </div>
                    <div className="h-2 bg-[#E5E5EA] dark:bg-[#38383A] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#007AFF] dark:bg-[#0A84FF] transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {singleImageState.mainImage && (
                      <span className="text-sm text-[#8E8E93] dark:text-[#8E8E93]">
                        {singleImageState.mainImage.name}
                      </span>
                    )}
                  </div>
                  <Space size="middle">
                    {singleImageState.batchTextWatermarkId && processingState === ProcessingState.idle && (
                      <span className="text-sm text-[#8E8E93] dark:text-[#8E8E93] flex items-center">
                        预计处理 {(() => {
                          const batchWatermark = singleImageState.watermarks.find(w => w.id === singleImageState.batchTextWatermarkId);
                          if (batchWatermark && batchWatermark.type === WatermarkType.TEXT) {
                            const textWatermark = batchWatermark as TextWatermark;
                            return textWatermark.batchTexts ? textWatermark.batchTexts.length : 0;
                          }
                          return 0;
                        })()} 张图片
                      </span>
                    )}
                    <Button
                      onClick={handleDownload}
                      disabled={processingState === ProcessingState.processing}
                      loading={processingState === ProcessingState.processing}
                      className="h-10 px-6 bg-[#007AFF] hover:bg-[#0071E7] disabled:bg-[#8E8E93] dark:bg-[#0A84FF] dark:hover:bg-[#0077ED] dark:disabled:bg-[#38383A] text-white rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-[#007AFF]/20 dark:shadow-[#0A84FF]/20 disabled:shadow-none"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      下载图片
                    </Button>
                  </Space>
                </div>
              </div>
            </div>

            {/* 右侧 - 水印配置（包含水印列表和添加水印按钮） */}
            <div className="w-96 border-l border-[#C6C6C8] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] flex flex-col">
              <div className="p-6 border-b border-[#C6C6C8] dark:border-[#38383A]">
                <h2 className="text-lg font-semibold text-[#000000] dark:text-[#FFFFFF] flex items-center">
                  <Settings className="mr-2 h-5 w-5 text-[#007AFF] dark:text-[#0A84FF]" />
                  水印配置
                </h2>
              </div>

              {/* 添加水印按钮 */}
              <div className="p-4 border-b border-[#C6C6C8] dark:border-[#38383A]">
                <div className="flex gap-3">
                  <div {...getImageWatermarkRootProps()} className="flex-1">
                    <input {...getImageWatermarkInputProps()} />
                    <Button
                      variant="ghost"
                      className="w-full h-10 bg-[#F2F2F7] hover:bg-[#E5E5EA] dark:bg-[#2C2C2E] dark:hover:bg-[#3A3A3C] text-[#000000] dark:text-[#FFFFFF] rounded-xl font-medium transition-colors cursor-pointer"
                    >
                      <ImageIcon className="h-4 w-4 mr-2" />
                      图片
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={addTextWatermark}
                    className="flex-1 h-10 bg-[#F2F2F7] hover:bg-[#E5E5EA] dark:bg-[#2C2C2E] dark:hover:bg-[#3A3A3C] text-[#000000] dark:text-[#FFFFFF] rounded-xl font-medium transition-colors"
                  >
                    <span className="mr-2">T</span>
                    文字
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={addBatchTextWatermark}
                    className="flex-1 h-10 bg-[#F2F2F7] hover:bg-[#E5E5EA] dark:bg-[#2C2C2E] dark:hover:bg-[#3A3A3C] text-[#000000] dark:text-[#FFFFFF] rounded-xl font-medium transition-colors"
                  >
                    <span className="mr-2">T+</span>
                    批量文字
                  </Button>
                </div>
              </div>

              {/* 水印列表 */}
              <div className="p-4 border-b border-[#C6C6C8] dark:border-[#38383A]">
                <h3 className="text-sm font-semibold text-[#000000] dark:text-[#FFFFFF] mb-3">
                  水印列表
                </h3>
                <div className="space-y-2">
                  {singleImageState.watermarks.length === 0 ? (
                    <div className="text-center p-3 text-[#8E8E93] dark:text-[#8E8E93] text-sm">
                      暂无水印
                    </div>
                  ) : (
                    singleImageState.watermarks.map((watermark) => (
                      <div
                          key={watermark.id}
                          className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                            singleImageState.selectedWatermarkId === watermark.id
                              ? 'bg-[#007AFF]/10 dark:bg-[#0A84FF]/10 border border-[#007AFF] dark:border-[#0A84FF]'
                              : 'bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C]'
                          }`}
                        >
                          <div 
                            className="flex-1 cursor-pointer flex items-center gap-3" 
                            onClick={() => setSingleImageState(prev => ({
                              ...prev,
                              selectedWatermarkId: watermark.id
                            }))}
                          >
                            <div className="h-10 w-10 rounded-lg bg-[#E5E5EA] dark:bg-[#38383A] flex items-center justify-center flex-shrink-0">
                              {watermark.type === WatermarkType.IMAGE ? (
                                <ImageIcon className="h-5 w-5 text-[#007AFF] dark:text-[#0A84FF]" />
                              ) : (
                                <span className="text-sm font-medium text-[#007AFF] dark:text-[#0A84FF]">T</span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0 overflow-hidden">
                              <p className="truncate text-sm font-medium text-[#000000] dark:text-[#FFFFFF] whitespace-nowrap overflow-hidden text-ellipsis">
                                {watermark.type === WatermarkType.IMAGE 
                                  ? watermark.name 
                                  : (watermark as TextWatermark).isBatch 
                                    ? '批量文字水印' 
                                    : '文字水印'
                                }
                              </p>
                              <p className="text-xs text-[#8E8E93] dark:text-[#8E8E93]">
                                {watermark.type === WatermarkType.IMAGE 
                                  ? '图片' 
                                  : (watermark as TextWatermark).isBatch 
                                    ? '批量文字' 
                                    : '文字'
                                }
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-[#8E8E93] hover:text-[#FF3B30] dark:hover:text-[#FF453A] hover:bg-[#FF3B30]/10 dark:hover:bg-[#FF453A]/10 rounded-lg"
                            onClick={() => {
                              setSingleImageState(prev => {
                                const updatedWatermarks = prev.watermarks.filter(w => w.id !== watermark.id);
                                const isBatchWatermark = watermark.type === WatermarkType.TEXT && (watermark as TextWatermark).isBatch;
                                return {
                                  ...prev,
                                  watermarks: updatedWatermarks,
                                  selectedWatermarkId: updatedWatermarks.length > 0 ? updatedWatermarks[0].id : null,
                                  batchTextWatermarkId: isBatchWatermark ? null : prev.batchTextWatermarkId,
                                };
                              });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                    ))
                  )}
                </div>
              </div>

              <ScrollArea className="flex-1 min-h-0">
                <div className="p-6">
                  {singleImageState.selectedWatermarkId ? (
                    <div className="space-y-6">
                      {(() => {
                        const selectedWatermark = singleImageState.watermarks.find(
                          w => w.id === singleImageState.selectedWatermarkId
                        );
                        if (!selectedWatermark) return null;

                        const handleWatermarkConfigChange = (updates: Partial<StampConfig>) => {
                          setSingleImageState(prev => ({
                            ...prev,
                            watermarks: prev.watermarks.map(w =>
                              w.id === selectedWatermark.id
                                ? { ...w, config: { ...w.config, ...updates } }
                                : w
                            ),
                          }));
                        };

                        const handleWatermarkTextChange = (text: string) => {
                          if (selectedWatermark.type === WatermarkType.TEXT) {
                            setSingleImageState(prev => ({
                              ...prev,
                              watermarks: prev.watermarks.map(w =>
                                w.id === selectedWatermark.id
                                  ? { ...w, text }
                                  : w
                              ),
                            }));
                          }
                        };

                        return (
                          <>
                            {selectedWatermark.type === WatermarkType.TEXT && (
                              <>
                                {(selectedWatermark as TextWatermark).isBatch ? (
                                  <>
                                    <div>
                                      <Label className="block text-sm font-semibold text-[#000000] dark:text-[#FFFFFF] mb-3">
                                        批量文字内容
                                      </Label>
                                      <textarea
                                        value={(selectedWatermark as TextWatermark).batchTexts?.join('; ') || ''}
                                        onChange={(e) => {
                                          const batchTexts = e.target.value.split(';').map(text => text.trim()).filter(text => text);
                                          if (batchTexts.length > 2000) {
                                            setError('批量文字最多只能添加2000个');
                                            return;
                                          }
                                          setSingleImageState(prev => ({
                                            ...prev,
                                            watermarks: prev.watermarks.map(w =>
                                              w.id === selectedWatermark.id
                                                ? { ...w, batchTexts, text: batchTexts[0] || '批量文字' }
                                                : w
                                            ),
                                          }));
                                        }}
                                        placeholder="请输入多个文字，用分号分隔"
                                        rows={4}
                                        className="w-full bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#C6C6C8] dark:border-[#38383A] rounded-xl text-[#000000] dark:text-[#FFFFFF] p-3 resize-y"
                                      />
                                      <p className="text-xs text-[#8E8E93] dark:text-[#8E8E93] mt-2">
                                        当前数量: {(selectedWatermark as TextWatermark).batchTexts?.length || 0}/2000
                                      </p>
                                    </div>
                                  </>
                                ) : (
                                  <div>
                                    <Label className="block text-sm font-semibold text-[#000000] dark:text-[#FFFFFF] mb-3">
                                      文字内容
                                    </Label>
                                    <Input
                                      value={(selectedWatermark as TextWatermark).text}
                                      onChange={(e) => handleWatermarkTextChange(e.target.value)}
                                      className="h-10 bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#C6C6C8] dark:border-[#38383A] rounded-xl text-[#000000] dark:text-[#FFFFFF]"
                                    />
                                  </div>
                                )}

                                <div>
                                  <Label className="block text-sm font-semibold text-[#000000] dark:text-[#FFFFFF] mb-3">
                                    字体
                                  </Label>
                                  <select
                                    value={(selectedWatermark as TextWatermark).font}
                                    onChange={(e) => {
                                      setSingleImageState(prev => ({
                                        ...prev,
                                        watermarks: prev.watermarks.map(w =>
                                          w.id === selectedWatermark.id
                                            ? { ...w, font: e.target.value }
                                            : w
                                        ),
                                      }));
                                    }}
                                    className="w-full h-10 bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#C6C6C8] dark:border-[#38383A] rounded-xl text-[#000000] dark:text-[#FFFFFF] px-3"
                                  >
                                    {systemFonts.map(font => (
                                      <option key={font} value={font}>{font}</option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <div className="flex items-center justify-between mb-3">
                                    <Label className="text-sm font-semibold text-[#000000] dark:text-[#FFFFFF]">
                                      字体大小
                                    </Label>
                                    <span className="text-sm text-[#8E8E93] dark:text-[#8E8E93] font-mono">
                                      {(selectedWatermark as TextWatermark).fontSize}px
                                    </span>
                                  </div>
                                  <div className="px-1">
                                    <Slider
                                      value={(selectedWatermark as TextWatermark).fontSize}
                                      min={12}
                                      max={72}
                                      step={1}
                                      onChange={(value) => {
                                        setSingleImageState(prev => ({
                                          ...prev,
                                          watermarks: prev.watermarks.map(w =>
                                            w.id === selectedWatermark.id
                                              ? { ...w, fontSize: value }
                                              : w
                                          ),
                                        }));
                                      }}
                                    />
                                  </div>
                                </div>

                                <div>
                                  <Label className="block text-sm font-semibold text-[#000000] dark:text-[#FFFFFF] mb-3">
                                    文字颜色
                                  </Label>
                                  <div className="flex items-center gap-3">
                                    <input
                                      type="color"
                                      value={(selectedWatermark as TextWatermark).color}
                                      onChange={(e) => {
                                        setSingleImageState(prev => ({
                                          ...prev,
                                          watermarks: prev.watermarks.map(w =>
                                            w.id === selectedWatermark.id
                                              ? { ...w, color: e.target.value }
                                              : w
                                          ),
                                        }));
                                      }}
                                      className="w-10 h-10 rounded-lg border border-[#C6C6C8] dark:border-[#38383A] cursor-pointer"
                                    />
                                    <Input
                                      value={(selectedWatermark as TextWatermark).color}
                                      onChange={(e) => {
                                        setSingleImageState(prev => ({
                                          ...prev,
                                          watermarks: prev.watermarks.map(w =>
                                            w.id === selectedWatermark.id
                                              ? { ...w, color: e.target.value }
                                              : w
                                          ),
                                        }));
                                      }}
                                      className="h-10 bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#C6C6C8] dark:border-[#38383A] rounded-xl text-[#000000] dark:text-[#FFFFFF]"
                                    />
                                  </div>
                                </div>
                              </>
                            )}

                            <div>
                              <Label className="block text-sm font-semibold text-[#000000] dark:text-[#FFFFFF] mb-4">
                                预设位置
                              </Label>
                              <div className="grid grid-cols-3 gap-3">
                                {(Object.entries(STAMP_PRESETS) as [PresetPosition, string][]).map(([key, label]) => (
                                  <Button
                                    key={key}
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      if (singleImageState.mainImage) {
                                        const img = new Image();
                                        img.onload = () => {
                                          const pos = calculatePresetPosition(
                                            key,
                                            img.width,
                                            img.height,
                                            selectedWatermark.config.width,
                                            selectedWatermark.config.height
                                          );
                                          handleWatermarkConfigChange({ x: pos.x, y: pos.y });
                                        };
                                        img.src = singleImageState.mainImage.previewUrl;
                                      }
                                    }}
                                    className="h-10 w-full bg-[#F2F2F7] hover:bg-[#E5E5EA] dark:bg-[#2C2C2E] dark:hover:bg-[#3A3A3C] text-[#000000] dark:text-[#FFFFFF] rounded-xl font-medium transition-colors"
                                  >
                                    {label}
                                  </Button>
                                ))}
                              </div>
                            </div>

                            {selectedWatermark.type === WatermarkType.IMAGE && (
                              <div>
                                <div className="flex items-center justify-between mb-3">
                                  <Label className="text-sm font-semibold text-[#000000] dark:text-[#FFFFFF]">
                                    水印大小
                                  </Label>
                                  <span className="text-sm text-[#8E8E93] dark:text-[#8E8E93] font-mono">
                                    {selectedWatermark.config.width.toFixed(0)}px
                                  </span>
                                </div>
                                <div className="px-1">
                                  <Slider
                                    value={selectedWatermark.config.width}
                                    min={50}
                                    max={500}
                                    step={1}
                                    onChange={(value) => {
                                      const aspectRatio = selectedWatermark.config.width / selectedWatermark.config.height;
                                      handleWatermarkConfigChange({
                                        width: value,
                                        height: value / aspectRatio,
                                      });
                                    }}
                                  />
                                </div>
                              </div>
                            )}

                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <Label className="text-sm font-semibold text-[#000000] dark:text-[#FFFFFF]">
                                  透明度
                                </Label>
                                <span className="text-sm text-[#8E8E93] dark:text-[#8E8E93] font-mono">
                                  {Math.round(selectedWatermark.config.opacity * 100)}%
                                </span>
                              </div>
                              <div className="px-1">
                                <Slider
                                  value={selectedWatermark.config.opacity}
                                  min={0}
                                  max={1}
                                  step={0.01}
                                  onChange={(value) => handleWatermarkConfigChange({ opacity: value })}
                                />
                              </div>
                            </div>

                            <div className="pt-4 border-t border-[#C6C6C8] dark:border-[#38383A]">
                              <Label className="flex items-center text-sm font-semibold text-[#000000] dark:text-[#FFFFFF] mb-4">
                                <Move className="mr-2 h-4 w-4 text-[#007AFF] dark:text-[#0A84FF]" />
                                精确位置
                              </Label>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label htmlFor="watermark-pos-x" className="text-xs text-[#8E8E93] dark:text-[#8E8E93] mb-2 block">
                                    X 坐标
                                  </Label>
                                  <Input
                                    id="watermark-pos-x"
                                    type="number"
                                    value={selectedWatermark.config.x}
                                    onChange={(e) => handleWatermarkConfigChange({ x: Number(e.target.value) })}
                                    className="h-10 bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#C6C6C8] dark:border-[#38383A] rounded-xl text-[#000000] dark:text-[#FFFFFF]"
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="watermark-pos-y" className="text-xs text-[#8E8E93] dark:text-[#8E8E93] mb-2 block">
                                    Y 坐标
                                  </Label>
                                  <Input
                                    id="watermark-pos-y"
                                    type="number"
                                    value={selectedWatermark.config.y}
                                    onChange={(e) => handleWatermarkConfigChange({ y: Number(e.target.value) })}
                                    className="h-10 bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#C6C6C8] dark:border-[#38383A] rounded-xl text-[#000000] dark:text-[#FFFFFF]"
                                  />
                                </div>
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  ) : (
                    <div className="text-center p-6 text-[#8E8E93] dark:text-[#8E8E93]">
                      请选择一个水印进行配置
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ImageStampTool;
