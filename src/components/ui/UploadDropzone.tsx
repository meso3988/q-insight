'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Upload, File, X } from 'lucide-react';
import { useState, useCallback } from 'react';

interface UploadedFile {
  name: string;
  size: number;
  type: string;
}

interface UploadDropzoneProps {
  onFilesChange?: (files: UploadedFile[]) => void;
  accept?: string;
  maxFiles?: number;
  maxSize?: number;
}

export function UploadDropzone({
  onFilesChange,
  accept = '*',
  maxFiles = 5,
  maxSize = 10 * 1024 * 1024,
}: UploadDropzoneProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files).slice(0, maxFiles - files.length);
    const newFiles = droppedFiles.map(f => ({
      name: f.name,
      size: f.size,
      type: f.type,
    }));
    
    const updatedFiles = [...files, ...newFiles];
    setFiles(updatedFiles);
    onFilesChange?.(updatedFiles);
  }, [files, maxFiles, onFilesChange]);

  const removeFile = (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    onFilesChange?.(updatedFiles);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-4">
      <motion.div
        className={cn(
          "relative w-full",
          "transition-all duration-500 ease-in-out",
          isDragging
            ? 'bg-indigo-500/10 light:bg-indigo-50/80'
            : 'bg-white/5 light:bg-slate-50/50 hover:bg-white/[0.07] light:hover:bg-white'
        )}

        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        whileHover={{ scale: 1.01 }}
      >
        <div
          className={cn(
            "flex flex-col items-center justify-center w-full",
            "rounded-2xl border-2 border-dashed p-10 text-center",
            "transition-all duration-500 ease-in-out cursor-pointer",
            "bg-surface-dark/30 hover:bg-surface-dark/50",
            "border-white/10 hover:border-indigo-500/30",
            "group",
            isDragging && "border-indigo-500/50 bg-indigo-500/5 scale-[1.02]",
            "light:bg-white light:hover:bg-slate-50/50",
            "light:border-slate-200 light:hover:border-indigo-200",
            "light:shadow-premium-lg light:hover:shadow-premium-xl",
            isDragging && "light:bg-indigo-50 light:border-indigo-300"
          )}
        >

          <input
            type="file"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            accept={accept}
            multiple
            onChange={(e) => {
              const selectedFiles = Array.from(e.target.files || []).slice(0, maxFiles - files.length);
              const newFiles = selectedFiles.map(f => ({
                name: f.name,
                size: f.size,
                type: f.type,
              }));
              const updatedFiles = [...files, ...newFiles];
              setFiles(updatedFiles);
              onFilesChange?.(updatedFiles);
            }}
          />
          <div
            className={cn(
              "rounded-2xl p-4 mb-6",
              "bg-white/5 group-hover:bg-indigo-500/10",
              "transition-all duration-500 ease-in-out",
              "group-hover:scale-110 group-hover:rotate-3",
              isDragging && "bg-indigo-500/20 scale-110",
              "light:bg-indigo-50 light:group-hover:bg-indigo-100/80 light:text-indigo-600"
            )}
          >
            <Upload
              className={cn(
                "h-8 w-8 transition-colors duration-300",
                isDragging ? "text-indigo-400" : "text-white/40 group-hover:text-indigo-400",
                "light:text-indigo-500 light:group-hover:text-indigo-600"
              )}
              strokeWidth={1.5}
            />
          </div>
          <p className="text-xl font-bold text-white light:text-slate-900 mb-2 tracking-tight">
            اسحب الملفات هنا أو انقر للتحميل
          </p>
          <p className="text-sm text-white/40 light:text-slate-500 font-medium">
            الحد الأقصى {maxFiles} ملفات، {formatSize(maxSize)} لكل ملف
          </p>

        </div>
      </motion.div>

      {files.length > 0 && (
        <div className="space-y-3 mt-6">
          {files.map((file, index) => (
            <motion.div
              key={index}
              className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 light:bg-white light:border-slate-100 light:shadow-premium transition-all hover:shadow-premium-lg group"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ x: 4 }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 light:bg-indigo-50 flex items-center justify-center text-indigo-400 light:text-indigo-600 transition-transform group-hover:scale-110">
                  <File size={24} strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-base font-bold text-white light:text-slate-900">{file.name}</p>
                  <p className="text-sm text-white/40 light:text-slate-500 font-medium">{formatSize(file.size)}</p>
                </div>
              </div>
              <button
                onClick={() => removeFile(index)}
                className="w-10 h-10 rounded-xl bg-white/5 light:bg-slate-50 hover:bg-rose-500/10 light:hover:bg-rose-50 flex items-center justify-center text-white/40 hover:text-rose-400 light:text-slate-400 light:hover:text-rose-600 transition-all duration-300"
              >
                <X size={18} strokeWidth={2} />
              </button>
            </motion.div>

          ))}
        </div>
      )}
    </div>
  );
}
