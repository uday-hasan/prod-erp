"use client";

import { X } from "lucide-react";
import React from "react";
import VideoPlayer from "./VideoPlayer";
import { CmsMedia } from "@/hooks/cms/media/useCmsMedia";

interface MediaPreviewModalProps {
  open: boolean;
  onClose: () => void;
  item: CmsMedia | null;
}

export default function MediaPreviewModal({
  open,
  onClose,
  item,
}: MediaPreviewModalProps) {
  if (!open || !item) return null;

  const getMediaUrl = () => {
    if (typeof item.image === "string" && item.image.includes("/storage/")) {
      const parts = item.image.split("/storage/");
      const actualUrl = parts[1];
      return actualUrl.startsWith("http") ? actualUrl : `https://${actualUrl}`;
    }
    return item.image.toString();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-orange-950/70 backdrop-blur-sm p-4">
      {/* Modal Content */}
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center bg-orange-500 px-4 py-3">
          <h2 className="text-lg sm:text-xl font-semibold text-white">
            {item.title}
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:text-orange-100 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-4">
          {/* Media Preview */}
          <div className="w-full aspect-video bg-orange-50 border border-orange-200 rounded-lg overflow-hidden flex items-center justify-center">
            {item.type === "image" ? (
              <img
                src={getMediaUrl()}
                alt={item.title}
                className="w-full h-full object-contain"
              />
            ) : (
              <VideoPlayer url={getMediaUrl()} />
            )}
          </div>

          {/* Media Details */}
          <div className="space-y-2 text-orange-900">
            <p>
              <span className="font-semibold text-orange-700">Type:</span>{" "}
              {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </p>
            <p>
              <span className="font-semibold text-orange-700">File Type:</span>{" "}
              {item.file_type}
            </p>
            {item.created_at && (
              <p>
                <span className="font-semibold text-orange-700">Created:</span>{" "}
                {new Date(item.created_at).toLocaleString()}
              </p>
            )}
            {item.updated_at && (
              <p>
                <span className="font-semibold text-orange-700">Updated:</span>{" "}
                {new Date(item.updated_at).toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
