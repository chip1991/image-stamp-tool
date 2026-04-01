import React, { useCallback, useState } from 'react';
import { useDropzone, DropzoneOptions } from 'react-dropzone';
import { Upload as UploadIcon, X, File as FileIcon, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from './Button';

export interface UploadProps extends Omit<DropzoneOptions, 'onDrop'> {
  className?: string;
  onUpload?: (files: File[]) => void;
  value?: File[];
  onChange?: (files: File[]) => void;
  maxFiles?: number;
  showList?: boolean;
}

export const Upload: React.FC<UploadProps> = ({ 
  className, 
  onUpload, 
  value = [], 
  onChange,
  maxFiles = 0,
  showList = true,
  ...props 
}) => {
  const [files, setFiles] = useState<File[]>(value);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    let newFiles = [...files, ...acceptedFiles];
    if (maxFiles > 0) {
      newFiles = newFiles.slice(0, maxFiles);
    }
    setFiles(newFiles);
    onChange?.(newFiles);
    onUpload?.(newFiles);
  }, [files, maxFiles, onChange, onUpload]);

  const removeFile = (e: React.MouseEvent, fileToRemove: File) => {
    e.stopPropagation();
    const newFiles = files.filter(file => file !== fileToRemove);
    setFiles(newFiles);
    onChange?.(newFiles);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: maxFiles > 0 ? maxFiles : undefined,
    ...props
  });

  return (
    <div className={cn("w-full", className)}>
      <div 
        {...getRootProps()} 
        className={cn(
          "border-2 border-dashed border-gray-300 rounded-lg p-8 text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-4 bg-gray-50/50 hover:bg-gray-50 hover:border-blue-500",
          isDragActive && "border-blue-500 bg-blue-50",
          className
        )}
      >
        <input {...getInputProps()} />
        <div className="p-4 bg-white rounded-full shadow-sm border border-gray-100">
          <UploadIcon className="w-8 h-8 text-blue-500" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-gray-900">
            {isDragActive ? "Drop the files here" : "Click or drag files to upload"}
          </p>
          <p className="text-xs text-gray-500">
            SVG, PNG, JPG or GIF (max. 800x400px)
          </p>
        </div>
      </div>

      {showList && files.length > 0 && (
        <ul className="mt-4 space-y-2">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-md shadow-sm group">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="flex-shrink-0 w-10 h-10 bg-gray-100 rounded-md flex items-center justify-center border border-gray-200">
                  {file.type.startsWith('image/') ? (
                    <ImageIcon className="w-5 h-5 text-gray-500" />
                  ) : (
                    <FileIcon className="w-5 h-5 text-gray-500" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => removeFile(e, file)}
              >
                <X className="w-4 h-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
