"use client";

import React, { useState } from "react";
import { FileWarning, Upload, X } from "lucide-react";

interface FileUploadProps {
  file: File | string;
  onChange: (file: File | string) => void;
  maxSizeMB?: number;
}

const FileUpload: React.FC<FileUploadProps> = ({
  file,
  onChange,
  maxSizeMB = 2,
}) => {
  const [error, setError] = useState("");

  const handleFile = (selected: File) => {
    if (selected.size / 1024 / 1024 > maxSizeMB) {
      setError(`File size must be ≤ ${maxSizeMB}MB`);
      return;
    }
    setError("");
    onChange(selected);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="border-2 border-dashed border-orange-300 rounded-xl p-6 text-center cursor-pointer bg-orange-50 hover:bg-orange-100 transition"
      onClick={() => document.getElementById("file-input")?.click()}
    >
      <input
        id="file-input"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
      />

      {!file ? (
        <div className="flex flex-col items-center text-orange-600">
          <Upload className="w-10 h-10 mb-2" />
          <p className="text-sm font-medium">Select or drag & drop file</p>
          <p className="text-xs text-gray-500">Max {maxSizeMB}MB</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          {file instanceof File ? (
            <img
              src={URL.createObjectURL(file)}
              alt="preview"
              className="w-24 h-24 object-contain rounded-lg border"
            />
          ) : (
            <p className="text-sm">{file}</p>
          )}
          <button
            className="text-xs text-red-500 flex items-center gap-1"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
          >
            <X className="h-4 w-4" /> Remove
          </button>
        </div>
      )}

      {error && (
        <p className="text-red-500 font-bold text-xs mt-2 flex items-center justify-center gap-2">
          <span>
            <FileWarning />
          </span>
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};

export default FileUpload;
