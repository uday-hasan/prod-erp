"use client";
import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FileUpload from "@/components/shared/custom/FileUpload";
import Swal from "sweetalert2";
import { GALLERY_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { useRouter } from "next/navigation";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";
import { X } from "lucide-react";

const type = ["image", "video"] as const;

const addMediaSchema = z.object({
  title: z.string().min(1, "Title is required"),
  type: z.enum(type).default("image").unwrap(),
  file_type: z.enum(["file", "url"]).optional(),
  image: z
    .union([
      z.instanceof(File),
      z.string().url("Please enter a valid URL"),
      z.null(),
    ])
    .optional(),
});

type AddMediaForm = z.infer<typeof addMediaSchema>;

export default function EditMedia({ id }: { id: string }) {
  const { checkAccess } = useCheckPermission();
  const editMedia = checkAccess("gallery.update");
  const { token } = useSelector((state: RootState) => state.user);
  const [selectedFile, setSelectedFile] = useState<File | string>("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<AddMediaForm>({
    resolver: zodResolver(addMediaSchema),
    defaultValues: {
      title: "",
      type: "image",
      file_type: "file",
      image: null,
    },
  });

  const watchedType = watch("type");
  const watchedFileType = watch("file_type");

  // ✅ Fetch media by ID
  useEffect(() => {
    const fetchMedia = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${GALLERY_API}/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const result = await response.json();

        if (result?.data) {
          const media = result.data;

          setValue("title", media.title || "");
          setValue("type", media.type || "image");
          setValue("file_type", media.file_type || "file");

          // prefill image or video URL
          if (media.image && typeof media.image === "string") {
            setSelectedFile(media.image);
            setValue("image", media.image);
          }
        } else {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: "Failed to fetch media details",
          });
        }
      } catch (error) {
        console.error(error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Unable to fetch media data",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMedia();
  }, [id, token, setValue]);

  const handleFileChange = (file: File | string) => {
    setSelectedFile(file);
    setValue("image", file instanceof File ? file : null, {
      shouldValidate: true,
    });
  };

  // ✅ Submit handler (update existing)
  const onSubmit = async (data: AddMediaForm) => {
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("type", data.type);

      if (data.type === "video") {
        formData.append("file_type", "url");
        formData.append("image", data.image as string);
      } else {
        // Determine if new file uploaded
        if (data.image instanceof File) {
          formData.append("file_type", "file");
          formData.append("image", data.image);
        } else if (typeof data.image === "string" && data.image.trim() !== "") {
          formData.append("file_type", "url");
          formData.append("image", data.image);
        } else {
          formData.append("file_type", "file");
        }
      }

      const response = await fetch(`${GALLERY_API}/${id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Media updated successfully",
        });
        router.push("/cms/media");
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: result.message || "Failed to update media",
        });
      }
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error?.message || "There was an error updating the media",
      });
    }
  };

  if (loading) {
    return (
      <div className="w-full h-[60vh] flex items-center justify-center">
        <div className="text-orange-500 font-medium animate-pulse">
          Loading media details...
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div>
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-1 h-8 bg-orange-500 rounded-full"></div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Edit Media
            </h1>
          </div>
          <p className="text-sm md:text-base text-gray-600 ml-7">
            Update image or video information from your media library
          </p>
        </div>

        {editMedia ? (
          <Card className="border border-gray-200 shadow-sm bg-white p-0">
            <CardContent className="p-0">
              <form onSubmit={handleSubmit(onSubmit)}>
                {/* ✅ Basic Information */}
                <div className="p-6 md:p-8 border-b border-gray-200">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      Basic Information
                    </h2>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">
                      Media Title <span className="text-orange-500">*</span>
                    </Label>
                    <Input
                      {...register("title")}
                      placeholder="Enter media title"
                      className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                    />
                    {errors.title && (
                      <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                        <span>⚠</span> {String(errors.title.message)}
                      </p>
                    )}
                  </div>
                </div>

                {/* ✅ Media Upload Section */}
                {watchedType && (
                  <div className="p-6 md:p-8 border-b border-gray-200">
                    <div className="flex items-center gap-2 mb-6">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <h2 className="text-lg font-semibold text-gray-900">
                        {watchedType === "video"
                          ? "Video Upload Section"
                          : "Media Upload Section"}
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Left: Type + Upload Method */}
                      <div className="space-y-6">
                        {/* Media Type */}
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            Media Type{" "}
                            <span className="text-orange-500">*</span>
                          </Label>
                          <Controller
                            control={control}
                            name="type"
                            render={({ field }) => (
                              <Select
                                value={field.value}
                                onValueChange={(val) => {
                                  field.onChange(val);
                                  setValue("image", null);
                                  setSelectedFile("");
                                  if (val === "video") {
                                    setValue("file_type", "url");
                                  } else {
                                    setValue("file_type", "file");
                                  }
                                }}
                              >
                                <SelectTrigger className="w-full rounded-lg border-2 border-orange-200 bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 placeholder-gray-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-200/50">
                                  <SelectValue placeholder="Select media type" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="image">Image</SelectItem>
                                  <SelectItem value="video">Video</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </div>

                        {/* Upload Method */}
                        {watchedType === "image" && (
                          <div>
                            <Label className="text-sm font-medium text-gray-700 mb-2 block">
                              Upload Method{" "}
                              <span className="text-orange-500">*</span>
                            </Label>
                            <Controller
                              control={control}
                              name="file_type"
                              render={({ field }) => (
                                <Select
                                  value={field.value}
                                  onValueChange={(val) => {
                                    field.onChange(val);
                                    setValue(
                                      "file_type",
                                      val as "url" | "file"
                                    );
                                    setValue("image", null);
                                    setSelectedFile("");
                                  }}
                                >
                                  <SelectTrigger className="w-full rounded-lg border-2 border-orange-200 bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 placeholder-gray-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-200/50">
                                    <SelectValue placeholder="Select upload method" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="file">
                                      Upload File
                                    </SelectItem>
                                    <SelectItem value="url">
                                      Image URL
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            />
                          </div>
                        )}
                      </div>

                      {/* Right: Upload Input */}
                      <div>
                        {watchedType === "video" ? (
                          <div>
                            <Label className="text-sm font-medium text-gray-700 mb-2 block">
                              Video URL{" "}
                              <span className="text-orange-500">*</span>
                            </Label>
                            <Input
                              type="url"
                              placeholder="Enter video URL (e.g., YouTube)"
                              {...register("image")}
                              className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                            />
                          </div>
                        ) : watchedFileType === "file" ? (
                          <div>
                            <Label className="text-sm font-medium text-gray-700 mb-2 block">
                              Upload Image{" "}
                              <span className="text-orange-500">*</span>
                            </Label>
                            {selectedFile ? (
                              <div className="relative w-fit border-2 border-orange-400 rounded-xl overflow-hidden shadow-lg">
                                <img
                                  src={
                                    typeof selectedFile === "string"
                                      ? selectedFile
                                      : URL.createObjectURL(selectedFile)
                                  }
                                  alt="Preview"
                                  className="w-64 h-64 object-cover transition-transform duration-300 hover:scale-105"
                                />
                                <button
                                  className="absolute top-2 right-2 z-10 bg-orange-500/80 hover:bg-orange-600 text-white rounded-full p-1 shadow-md transition-all duration-200"
                                  onClick={() => {
                                    setSelectedFile("");
                                    setValue("image", null);
                                  }}
                                >
                                  <X />
                                </button>
                              </div>
                            ) : (
                              <FileUpload
                                file={selectedFile}
                                onChange={handleFileChange}
                                maxSizeMB={5}
                              />
                            )}
                          </div>
                        ) : (
                          <div>
                            <Label className="text-sm font-medium text-gray-700 mb-2 block">
                              Image URL{" "}
                              <span className="text-orange-500">*</span>
                            </Label>
                            <Input
                              type="url"
                              placeholder="Enter image URL"
                              {...register("image")}
                              className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer */}
                <div className="p-6 md:p-8 bg-gray-50 border-t border-gray-200">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-gray-600">
                      All fields marked with{" "}
                      <span className="text-orange-500">*</span> are required
                    </p>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => reset()}
                        className="flex-1 sm:flex-none h-11 border-gray-300 hover:bg-gray-100"
                      >
                        Reset
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 sm:flex-none h-11 bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSubmitting ? "Updating..." : "Update Media"}
                      </Button>
                    </div>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Unauthorized requiredPermission="gallery.update" />
        )}
      </div>
    </div>
  );
}
