// "use client";
// import React, { useState } from "react";
// import { useForm, Controller } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import * as z from "zod";
// import { Card, CardContent } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Button } from "@/components/ui/button";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import FileUpload from "@/components/shared/custom/FileUpload";
// import Swal from "sweetalert2";
// import { GALLERY_API } from "@/api/api";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";

// const type = ["image", "video"] as const;

// // Schema for form validation
// const addMediaSchema = z.object({
//   title: z.string().min(1, "Title is required"),
//   type: z.enum(type).default("image").unwrap(),
//   file_type: z.enum(["file", "url"]).optional(),
//   image: z
//     .union([
//       z.instanceof(File),
//       z.string().url("Please enter a valid URL"),
//       z.null(),
//     ])
//     .optional(),
// });

// type AddMediaForm = z.infer<typeof addMediaSchema>;

// export default function AddMedia() {
//   const { token } = useSelector((state: RootState) => state.user);
//   const {
//     register,
//     handleSubmit,
//     control,
//     watch,
//     setValue,
//     formState: { errors, isSubmitting },
//     reset,
//   } = useForm<AddMediaForm>({
//     resolver: zodResolver(addMediaSchema),
//     defaultValues: {
//       title: "",
//       type: "image",
//       file_type: "file",
//       image: null,
//     },
//   });

//   const [selectedFile, setSelectedFile] = useState<File | string>("");
//   const watchedType = watch("type");
//   const watchedFileType = watch("file_type");

//   const handleFileChange = (file: File | string) => {
//     setSelectedFile(file);
//     setValue("image", file instanceof File ? file : null, {
//       shouldValidate: true,
//     });
//   };

//   const onSubmit = async (data: AddMediaForm) => {
//     try {
//       // Validation logic
//       if (data.type === "video") {
//         if (!data.image || typeof data.image !== "string") {
//           Swal.fire({
//             icon: "error",
//             title: "Error",
//             text: "Please enter a valid video URL",
//           });
//           return;
//         }
//       }

//       if (data.type === "image") {
//         if (data.file_type === "file") {
//           if (!(data.image instanceof File)) {
//             Swal.fire({
//               icon: "error",
//               title: "Error",
//               text: "Please upload an image file",
//             });
//             return;
//           }
//         } else if (data.file_type === "url") {
//           if (!data.image || typeof data.image !== "string") {
//             Swal.fire({
//               icon: "error",
//               title: "Error",
//               text: "Please enter a valid image URL",
//             });
//             return;
//           }
//         }
//       }

//       const formData = new FormData();
//       formData.append("title", data.title);
//       formData.append("type", data.type);

//       if (data.type === "video") {
//         formData.append("file_type", "url");
//         formData.append("image", data.image as string);
//       } else {
//         formData.append("file_type", data.file_type || "file");
//         if (data.file_type === "file" && data.image instanceof File) {
//           formData.append("image", data.image);
//         } else if (data.file_type === "url") {
//           formData.append("image", data.image as string);
//         }
//       }

//       // Simulate API call
//       try {
//         const response = await fetch(GALLERY_API, {
//           method: "POST",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             Accept: "application/json",
//           },
//           body: formData,
//         });
//         const result = await response.json();
//         if (result.success) {
//           // Success feedback
//           Swal.fire({
//             icon: "success",
//             title: "Success",
//             text: result.message || "Media added successfully",
//           });

//           reset();
//           setSelectedFile("");
//         } else {
//           // Success feedback
//           Swal.fire({
//             icon: "error",
//             title: "Error",
//             text: result.message || "Media added unsuccessful",
//           });

//           reset();
//           setSelectedFile("");
//         }
//       } catch (error) {
//         // Success feedback
//         Swal.fire({
//           icon: "error",
//           title: "Error",
//           text: "Something went wrong when adding media",
//         });
//       }
//     } catch (error: any) {
//       console.error(error);
//       Swal.fire({
//         icon: "error",
//         title: "Error",
//         text: error?.message || "There was an error adding the media",
//       });
//     }
//   };

//   return (
//     <div className="w-full min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
//       <div className="">
//         {/* Header Section */}
//         <div className="mb-6">
//           <div className="flex items-center gap-3 mb-2">
//             <div className="w-1 h-8 bg-orange-500 rounded-full"></div>
//             <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
//               Add New Media
//             </h1>
//           </div>
//           <p className="text-sm md:text-base text-gray-600 ml-7">
//             Upload images or add video links to your media library
//           </p>
//         </div>

//         <Card className="border border-gray-200 shadow-sm bg-white p-0">
//           <CardContent className="p-0">
//             <form onSubmit={handleSubmit(onSubmit)}>
//               {/* Basic Information Section */}
//               <div className="p-6 md:p-8 border-b border-gray-200">
//                 <div className="flex items-center gap-2 mb-6">
//                   <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
//                   <h2 className="text-lg font-semibold text-gray-900">
//                     Basic Information
//                   </h2>
//                 </div>

//                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//                   {/* Title */}
//                   <div>
//                     <Label className="text-sm font-medium text-gray-700 mb-2 block">
//                       Media Title <span className="text-orange-500">*</span>
//                     </Label>
//                     <Input
//                       {...register("title")}
//                       placeholder="Enter media title"
//                       className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
//                     />
//                     {errors.title && (
//                       <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
//                         <span>⚠</span> {String(errors.title.message)}
//                       </p>
//                     )}
//                   </div>

//                   {/* Media Type */}
//                   <div>
//                     <Label className="text-sm font-medium text-gray-700 mb-2 block">
//                       Media Type <span className="text-orange-500">*</span>
//                     </Label>
//                     <Controller
//                       control={control}
//                       name="type"
//                       render={({ field }) => (
//                         <Select
//                           value={field.value}
//                           onValueChange={(val) => {
//                             field.onChange(val);
//                             // Reset file-related fields when type changes
//                             setValue("image", null);
//                             setSelectedFile("");
//                             if (val === "video") {
//                               setValue("file_type", "url");
//                             } else {
//                               setValue("file_type", "file");
//                             }
//                           }}
//                         >
//                           <SelectTrigger className="w-full rounded-lg border-2 border-orange-200 bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 placeholder-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50">
//                             <SelectValue placeholder="Select media type" />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="image">Image</SelectItem>
//                             <SelectItem value="video">Video</SelectItem>
//                           </SelectContent>
//                         </Select>
//                       )}
//                     />
//                     {errors.type && (
//                       <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
//                         <span>⚠</span> {String(errors.type.message)}
//                       </p>
//                     )}
//                   </div>
//                 </div>
//               </div>

//               {/* Media Upload Section - Only show when type is selected */}
//               {watchedType && (
//                 <div className="p-6 md:p-8 border-b border-gray-200">
//                   <div className="flex items-center gap-2 mb-6">
//                     <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
//                     <h2 className="text-lg font-semibold text-gray-900">
//                       {watchedType === "video" ? "Video Link" : "Media Upload"}
//                     </h2>
//                   </div>

//                   {watchedType === "video" ? (
//                     // Video URL Input
//                     <div>
//                       <Label className="text-sm font-medium text-gray-700 mb-2 block">
//                         Video URL <span className="text-orange-500">*</span>
//                       </Label>
//                       <Input
//                         type="url"
//                         placeholder="Enter video URL (e.g., YouTube, Vimeo)"
//                         {...register("image")}
//                         className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
//                       />
//                       {errors.image && (
//                         <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
//                           <span>⚠</span> {String(errors.image.message)}
//                         </p>
//                       )}
//                       <p className="text-xs text-gray-500 mt-2">
//                         Supported platforms: YouTube, Vimeo, and other video
//                         hosting services
//                       </p>
//                     </div>
//                   ) : (
//                     // Image Upload Options
//                     <div className="space-y-6">
//                       {/* File Type Selector for Images */}
//                       <div>
//                         <Label className="text-sm font-medium text-gray-700 mb-2 block">
//                           Upload Method{" "}
//                           <span className="text-orange-500">*</span>
//                         </Label>
//                         <Controller
//                           control={control}
//                           name="file_type"
//                           render={({ field }) => (
//                             <Select
//                               value={field.value}
//                               onValueChange={(val) => {
//                                 field.onChange(val);
//                                 setValue("file_type", val as "url" | "file");
//                                 setValue("image", null);
//                                 setSelectedFile("");
//                               }}
//                             >
//                               <SelectTrigger className="w-full rounded-lg border-2 border-orange-200 bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 placeholder-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50">
//                                 <SelectValue placeholder="Select upload method" />
//                               </SelectTrigger>
//                               <SelectContent>
//                                 <SelectItem value="file">
//                                   Upload File
//                                 </SelectItem>
//                                 <SelectItem value="url">Image URL</SelectItem>
//                               </SelectContent>
//                             </Select>
//                           )}
//                         />
//                       </div>

//                       {/* Conditional Input based on file_type */}
//                       {watchedFileType === "file" ? (
//                         <div>
//                           <Label className="text-sm font-medium text-gray-700 mb-2 block">
//                             Upload Image{" "}
//                             <span className="text-orange-500">*</span>
//                           </Label>
//                           <FileUpload
//                             file={selectedFile}
//                             onChange={handleFileChange}
//                             maxSizeMB={5}
//                           />
//                           {errors.image && (
//                             <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
//                               <span>⚠</span> {String(errors.image.message)}
//                             </p>
//                           )}
//                         </div>
//                       ) : (
//                         <div>
//                           <Label className="text-sm font-medium text-gray-700 mb-2 block">
//                             Image URL <span className="text-orange-500">*</span>
//                           </Label>
//                           <Input
//                             type="url"
//                             placeholder="Enter image URL"
//                             {...register("image")}
//                             className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
//                           />
//                           {errors.image && (
//                             <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
//                               <span>⚠</span> {String(errors.image.message)}
//                             </p>
//                           )}
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               )}

//               {/* Footer Actions */}
//               <div className="p-6 md:p-8 bg-gray-50 border-t border-gray-200">
//                 <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
//                   <p className="text-sm text-gray-600">
//                     All fields marked with{" "}
//                     <span className="text-orange-500">*</span> are required
//                   </p>
//                   <div className="flex items-center gap-3 w-full sm:w-auto">
//                     <Button
//                       type="button"
//                       variant="outline"
//                       onClick={() => {
//                         reset();
//                         setSelectedFile("");
//                       }}
//                       className="flex-1 sm:flex-none h-11 border-gray-300 hover:bg-gray-100"
//                     >
//                       Clear Form
//                     </Button>
//                     <Button
//                       type="submit"
//                       disabled={isSubmitting}
//                       className="flex-1 sm:flex-none h-11 bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-orange-500 transition-colors"
//                     >
//                       {isSubmitting ? (
//                         <span className="flex items-center gap-2">
//                           <svg
//                             className="animate-spin h-4 w-4"
//                             viewBox="0 0 24 24"
//                           >
//                             <circle
//                               className="opacity-25"
//                               cx="12"
//                               cy="12"
//                               r="10"
//                               stroke="currentColor"
//                               strokeWidth="4"
//                               fill="none"
//                             />
//                             <path
//                               className="opacity-75"
//                               fill="currentColor"
//                               d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                             />
//                           </svg>
//                           Adding Media...
//                         </span>
//                       ) : (
//                         "Add Media"
//                       )}
//                     </Button>
//                   </div>
//                 </div>
//               </div>
//             </form>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// }

"use client";
import React, { useState } from "react";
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
import { ArrowLeft } from "lucide-react";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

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

export default function AddMedia() {
  const { checkAccess } = useCheckPermission();
  const addMedia = checkAccess("gallery.create");
  const router = useRouter();
  const { token } = useSelector((state: RootState) => state.user);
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

  const [selectedFile, setSelectedFile] = useState<File | string>("");
  const watchedType = watch("type");
  const watchedFileType = watch("file_type");

  const handleFileChange = (file: File | string) => {
    setSelectedFile(file);
    setValue("image", file instanceof File ? file : null, {
      shouldValidate: true,
    });
  };

  const onSubmit = async (data: AddMediaForm) => {
    try {
      if (data.type === "video") {
        if (!data.image || typeof data.image !== "string") {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: "Please enter a valid video URL",
          });
          return;
        }
      }

      if (data.type === "image") {
        if (data.file_type === "file") {
          if (!(data.image instanceof File)) {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: "Please upload an image file",
            });
            return;
          }
        } else if (data.file_type === "url") {
          if (!data.image || typeof data.image !== "string") {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: "Please enter a valid image URL",
            });
            return;
          }
        }
      }

      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("type", data.type);

      if (data.type === "video") {
        formData.append("file_type", "url");
        formData.append("image", data.image as string);
      } else {
        formData.append("file_type", data.file_type || "file");
        if (data.file_type === "file" && data.image instanceof File) {
          formData.append("image", data.image);
        } else if (data.file_type === "url") {
          formData.append("image", data.image as string);
        }
      }

      try {
        const response = await fetch(GALLERY_API, {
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
            text: result.message || "Media added successfully",
          });
          reset();
          setSelectedFile("");
        } else {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: result.message || "Media added unsuccessful",
          });
          reset();
          setSelectedFile("");
          router.push("/cms/media");
        }
      } catch {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Something went wrong when adding media",
        });
      }
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error?.message || "There was an error adding the media",
      });
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 px-4">
      <div>
        {/* Header */}
        <div className="mb-6">
          <div className=" py-4">
            <button
              onClick={() => router.back()}
              className="text-gray-700 hover:text-orange-600 font-medium inline-flex items-center transition-colors group"
            >
              <ArrowLeft className="mr-2 h-5 w-5 group-hover:-translate-x-1 transition-transform" />
              <span className="text-base">Back to Blogs</span>
            </button>
          </div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-1 h-8 bg-orange-500 rounded-full"></div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Add New Media
            </h1>
          </div>
          <p className="text-sm md:text-base text-gray-600 ml-7">
            Upload images or add video links to your media library
          </p>
        </div>

        {addMedia ? (
          <Card className="border border-gray-200 shadow-sm bg-white p-0">
            <CardContent className="p-0">
              <form onSubmit={handleSubmit(onSubmit)}>
                {/* ✅ Basic Information (Only Title) */}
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
                      {/* ✅ Left Side: Type + Upload Method */}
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

                      {/* ✅ Right Side: Upload Input */}
                      <div>
                        {watchedType === "video" ? (
                          <div>
                            <Label className="text-sm font-medium text-gray-700 mb-2 block">
                              Video URL{" "}
                              <span className="text-orange-500">*</span>
                            </Label>
                            <Input
                              type="url"
                              placeholder="Enter video URL (e.g., YouTube, Vimeo)"
                              {...register("image")}
                              className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                            />
                            {errors.image && (
                              <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                                <span>⚠</span> {String(errors.image.message)}
                              </p>
                            )}
                          </div>
                        ) : watchedFileType === "file" ? (
                          <div>
                            <Label className="text-sm font-medium text-gray-700 mb-2 block">
                              Upload Image{" "}
                              <span className="text-orange-500">*</span>
                            </Label>
                            <FileUpload
                              file={selectedFile}
                              onChange={handleFileChange}
                              maxSizeMB={5}
                            />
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
                        onClick={() => {
                          reset();
                          setSelectedFile("");
                        }}
                        className="flex-1 sm:flex-none h-11 border-gray-300 hover:bg-gray-100"
                      >
                        Clear Form
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 sm:flex-none h-11 bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <span className="flex items-center gap-2">
                            <svg
                              className="animate-spin h-4 w-4"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                                fill="none"
                              />
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              />
                            </svg>
                            Adding Media...
                          </span>
                        ) : (
                          "Add Media"
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Unauthorized requiredPermission="gallery.create" />
        )}
      </div>
    </div>
  );
}
