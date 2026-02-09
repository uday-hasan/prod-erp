"use client";
import { Edit, Eye, Image, Plus, Search, Trash2, Video } from "lucide-react";
import { useState } from "react";
import VideoPlayer from "./VideoPlayer";
import { useCmsMedia } from "@/hooks/cms/media/useCmsMedia";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import MediaPreviewModal from "./ViewMedia";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

interface MediaCardProps {
  item: {
    id: number;
    title: string;
    type: "image" | "video";
    file_type: "file" | "url";
    image: File | string;
  };
  handleDelete: (id: number) => Promise<void>;
  canEdit: boolean;
  canView: boolean;
  canDelete: boolean;
}

function MediaCard({
  item,
  handleDelete,
  canDelete,
  canEdit,
  canView,
}: MediaCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false); // NEW
  const router = useRouter();

  const getMediaUrl = () => {
    if (typeof item.image === "string" && item.image.includes("/storage/")) {
      const parts = item.image.split("/storage/");
      const actualUrl = parts[1];
      return actualUrl.startsWith("http") ? actualUrl : `https://${actualUrl}`;
    }
    return item.image.toString();
  };

  return (
    <>
      <div
        className="group relative flex flex-col items-center"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Card */}
        <div className="relative aspect-square w-full bg-white border-2 border-orange-100 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:border-orange-400 hover:-translate-y-1">
          {/* Media Content */}
          <div className="w-full h-full">
            {item.type === "image" ? (
              imageError ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-orange-50 text-orange-600">
                  <Image className="w-12 h-12 mb-2 text-orange-400" />
                  <p className="text-sm font-medium">Failed to load image</p>
                </div>
              ) : (
                <img
                  src={getMediaUrl()}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              )
            ) : (
              <div className="relative w-full h-full">
                <VideoPlayer url={getMediaUrl()} />
              </div>
            )}
          </div>

          {/* Media Type Badge */}
          <div className="absolute top-3 right-3 z-10">
            <div className="bg-white/95 backdrop-blur-sm rounded-full p-2 shadow-lg border border-orange-200">
              {item.type === "image" ? (
                <Image className="w-4 h-4 text-orange-500" />
              ) : (
                <Video className="w-4 h-4 text-orange-500" />
              )}
            </div>
          </div>

          {/* Hover Overlay */}
          {item.type === "image" && (
            <div
              className={`absolute inset-0 bg-orange-900/10 backdrop-blur-sm transition-opacity duration-300 ${
                isHovered ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-orange-950/50 to-transparent">
                <h3 className="text-white font-semibold text-sm line-clamp-2 mb-1">
                  {item.title}
                </h3>
                <p className="text-orange-200 text-xs">Image</p>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div
          className={`flex items-center justify-center gap-3 mt-3 transition-all duration-300 ${
            isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          }`}
        >
          {canView && (
            <button
              onClick={() => setIsModalOpen(true)} // OPEN MODAL
              className="p-2 bg-white border border-orange-200 rounded-full shadow-sm hover:bg-orange-100 transition"
              title="View"
            >
              <Eye className="w-4 h-4 text-orange-500" />
            </button>
          )}
          {canEdit && (
            <button
              onClick={() => router.push(`/website/media/${item.id}/edit`)}
              className="p-2 bg-white border border-orange-200 rounded-full shadow-sm hover:bg-orange-100 transition"
              title="Edit"
            >
              <Edit className="w-4 h-4 text-orange-500" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => handleDelete(item.id)}
              className="p-2 bg-white border border-orange-200 rounded-full shadow-sm hover:bg-orange-100 transition"
              title="Delete"
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </button>
          )}
        </div>
      </div>

      {/* Modal */}
      <MediaPreviewModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        item={item}
      />
    </>
  );
}

// Main MediaComponent
export default function MediaComponent() {
  const { checkAccess } = useCheckPermission();
  const editGallery = checkAccess("gallery.update");
  const viewGallery = checkAccess("gallery.view");
  const listGallery = checkAccess("gallery.list");
  const addGallery = checkAccess("gallery.create");
  const deleteGallery = checkAccess("gallery.delete");
  const {
    data: media,
    filters,
    setFilters,
    loading,
    total: totalData,
    handleDelete,
    perPage,
    page,
    setPage,
  } = useCmsMedia({ hasPermission: listGallery });
  const router = useRouter();
  return (
    <div className="w-full min-h-screen bg-orange-50/30 p-3 sm:p-4 md:p-6 lg:p-8">
      {/* Header Section */}
      <div className="mb-6 sm:mb-8 flex justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-1 h-8 sm:h-10 bg-orange-500 rounded-full shadow-sm"></div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-orange-950">
              Gallery
            </h1>
          </div>
          <p className="text-sm sm:text-base text-orange-700/80 ml-7">
            Browse and manage your images and videos
          </p>
        </div>
        {addGallery && (
          <Button
            className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg text-base font-semibold"
            onClick={() => router.push("/website/media/create")}
          >
            <Plus className="mr-2 h-5 w-5" />
            Create Gallery
          </Button>
        )}
      </div>

      {/* Search Bar */}
      {listGallery && (
        <div className="mb-6 sm:mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-orange-400" />
            <input
              type="text"
              placeholder="Search media by title..."
              value={filters.title}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, title: e.target.value }))
              }
              className="w-full pl-10 pr-4 h-11 sm:h-12 border-2 border-orange-200 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 focus:outline-none bg-white text-orange-950 placeholder-orange-400 transition-all"
            />
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
          {[...Array(8)].map((_, index) => (
            <div
              key={index}
              className="aspect-square bg-white border-2 border-orange-100 rounded-xl overflow-hidden animate-pulse"
            >
              <div className="w-full h-full bg-orange-100"></div>
            </div>
          ))}
        </div>
      )}
      {!listGallery && <Unauthorized requiredPermission="gallery.list" />}
      {/* No Media State */}
      {!loading && listGallery && (!media || media.length === 0) && (
        <div className="flex flex-col items-center justify-center py-12 sm:py-16 px-4">
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-orange-200 rounded-full flex items-center justify-center mb-4 shadow-lg">
            <Image className="w-10 h-10 sm:w-12 sm:h-12 text-orange-600" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-orange-950 mb-2">
            {filters.title ? "No media found" : "No media yet"}
          </h3>
          <p className="text-orange-700/80 text-center max-w-md text-sm sm:text-base">
            {filters.title
              ? "Try adjusting your search terms"
              : "Start by adding images or videos to your media library"}
          </p>
        </div>
      )}

      {/* Media Grid */}
      {!loading && media && media.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
          {media.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              handleDelete={handleDelete}
              canDelete={deleteGallery}
              canEdit={editGallery}
              canView={viewGallery}
            />
          ))}
        </div>
      )}

      {/* Pagination Info */}
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(totalData / perPage)}
        totalData={totalData}
      />
    </div>
  );
}
