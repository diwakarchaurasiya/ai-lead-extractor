"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, X } from "lucide-react";

interface UploadBoxProps {
  onFileSelected: (file: File) => void;
  selectedFile: File | null;
  onClear: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadBox({ onFileSelected, selectedFile, onClear }: UploadBoxProps) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted[0]) onFileSelected(accepted[0]);
    },
    [onFileSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: false,
    disabled: !!selectedFile,
  });

  if (selectedFile) {
    return (
      <div className="flex items-center gap-4 px-5 py-4 bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#5D2E46]/10 shrink-0">
          <FileText className="w-5 h-5 text-[#5D2E46]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">{selectedFile.name}</p>
          <p className="text-xs text-gray-500 mt-0.5">{formatBytes(selectedFile.size)}</p>
        </div>
        <button
          onClick={onClear}
          className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`relative flex flex-col items-center justify-center gap-3 px-8 py-12 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 ${
        isDragActive
          ? "border-[#5D2E46] bg-[#5D2E46]/5"
          : "border-gray-200 bg-white hover:border-[#5D2E46]/50 hover:bg-gray-50"
      }`}
    >
      <input {...getInputProps()} />
      <div
        className={`flex items-center justify-center w-14 h-14 rounded-2xl transition-colors ${
          isDragActive ? "bg-[#5D2E46]/15" : "bg-gray-100"
        }`}
      >
        <Upload
          className={`w-6 h-6 transition-colors ${isDragActive ? "text-[#5D2E46]" : "text-gray-400"}`}
        />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-gray-700">
          {isDragActive ? "Drop your CSV here" : "Drag & drop your CSV file"}
        </p>
        <p className="text-xs text-gray-400 mt-1">or click to browse — .csv files only</p>
      </div>
    </div>
  );
}
