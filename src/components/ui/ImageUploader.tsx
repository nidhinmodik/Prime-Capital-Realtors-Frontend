'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useDropzone, FileRejection, DropEvent } from 'react-dropzone';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImagePreview extends File {
  preview: string;
}

interface ImageUploaderProps {
  onFilesChange: (files: File[]) => void;
  maxFiles?: number;
  maxSize?: number; // in bytes
  className?: string;
}

export function ImageUploader({
  onFilesChange,
  maxFiles = 10,
  maxSize = 5 * 1024 * 1024, // 5MB
  className,
}: ImageUploaderProps) {
  const [files, setFiles] = useState<ImagePreview[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Notify the parent component when the file list changes
  useEffect(() => {
    onFilesChange(files);
    
    // Clean up preview URLs when component unmounts
    return () => {
      files.forEach(file => URL.revokeObjectURL(file.preview));
    };
  }, [files, onFilesChange]);

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[], event: DropEvent) => {
      if (fileRejections.length > 0) {
        const firstError = fileRejections[0].errors[0];
        if (firstError.code === 'file-too-large') {
          setError(`File is larger than ${maxSize / 1024 / 1024}MB`);
        } else if (firstError.code === 'too-many-files') {
          setError(`You can only upload a maximum of ${maxFiles} files.`);
        } else {
          setError(firstError.message);
        }
      } else {
        setError(null);
      }

      if (acceptedFiles.length) {
        const newFiles = acceptedFiles.map((file) =>
          Object.assign(file, {
            preview: URL.createObjectURL(file),
          })
        );
        
        setFiles((prevFiles) => {
          const combined = [...prevFiles, ...newFiles];
          return combined.slice(0, maxFiles);
        });
      }
    },
    [maxFiles, maxSize]
  );

  const removeFile = (index: number) => {
    setFiles((prevFiles) => {
      const newFiles = [...prevFiles];
      const removedFile = newFiles.splice(index, 1)[0];
      if (removedFile) {
        URL.revokeObjectURL(removedFile.preview); // Clean up memory
      }
      return newFiles;
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp'] },
    maxSize,
    maxFiles,
  });
  
  const previews = useMemo(() => (
    files.map((file, index) => (
      <div key={`${file.name}-${index}`} className="relative group w-32 h-32 rounded-lg overflow-hidden border border-gray-200">
        <img
          src={file.preview}
          alt={file.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-colors flex items-center justify-center">
          <button
            type="button"
            onClick={() => removeFile(index)}
            className="p-1.5 bg-white text-gray-800 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {index === 0 && (
          <div className="absolute bottom-0 left-0 right-0 bg-primary-600 text-white text-xs text-center py-0.5">
            Primary
          </div>
        )}
      </div>
    ))
  ), [files, removeFile]);

  return (
    <div className={cn('space-y-4', className)}>
      <div
        {...getRootProps()}
        className={cn(
          'relative block w-full rounded-lg border-2 border-dashed p-12 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 cursor-pointer',
          isDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300'
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-2 text-gray-500">
            <UploadCloud className="w-12 h-12" />
            <span className="font-semibold text-primary-600">Click to upload or drag and drop</span>
            <span className="text-sm">PNG, JPG, GIF up to 5MB</span>
        </div>
      </div>
      
      {error && <p className="text-sm text-red-600">{error}</p>}
      
      {files.length > 0 && (
        <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Image Previews ({files.length}/{maxFiles})</h3>
            <div className="flex flex-wrap gap-4">
                {previews}
            </div>
        </div>
      )}
    </div>
  );
}

export default ImageUploader;
