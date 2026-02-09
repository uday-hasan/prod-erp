// "use client";

// import React, { useEffect } from "react";
// import { useForm, Controller, SubmitHandler } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import * as z from "zod";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import { Label } from "@/components/ui/label";
// import { Button } from "@/components/ui/button";
// import { CATEGORY_FEATURE_API } from "@/api/api";
// import { CategoryFeaturesItem } from "@/hooks/cms/blogs/useCategoryFeatures";
// import CustomSelect from "@/components/shared/custom/CustomSelect";
// import FileUpload from "@/components/shared/custom/FileUpload";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import { useInfiniteInventoryCategory } from "@/hooks/useInfiniteInventoryCategory";

// // ✅ Fixed Zod schema
// const schema = z.object({
//   title: z.string().min(1, "Title is required"),
//   short_description: z.string().optional(),
//   description: z.string().optional(),
//   category_id: z.union([z.number(), z.null()]),
//   file_type: z.enum(["file", "url"]).default("file").unwrap(),
//   image: z
//     .union([z.instanceof(File), z.string()])
//     .nullable()
//     .optional(),
// });

// type FormData = z.infer<typeof schema>;

// interface Props {
//   isOpen: boolean;
//   onClose: () => void;
//   feature: CategoryFeaturesItem | null;
//   type: "add" | "edit" | "view";
// }

// export default function AddCategoryFeature({
//   isOpen,
//   onClose,
//   feature,
//   type,
// }: Props) {
//   const {
//     categories,
//     hasMore: hasMoreCategory,
//     loadMore: loadMoreCategory,
//     loading: categoryLoading,
//   } = useInfiniteInventoryCategory();
//   const { token } = useSelector((state: RootState) => state.user);
//   const {
//     control,
//     handleSubmit,
//     setValue,
//     reset,
//     watch,
//     formState: { isSubmitting },
//   } = useForm<FormData>({
//     resolver: zodResolver(schema),
//     defaultValues: {
//       title: "",
//       short_description: "",
//       description: "",
//       image: null,
//       category_id: null,
//       file_type: "file",
//     },
//   });

//   const fileType = watch("file_type");
//   const isEdit = type === "edit";
//   const isView = type === "view";

//   useEffect(() => {
//     if (feature && (isEdit || isView)) {
//       reset({
//         title: feature.title,
//         short_description: feature.short_description || "",
//         description: feature.description || "",
//         image: feature.image || null,
//         category_id: feature.category_id,
//         file_type: feature.file_type,
//       });
//     } else {
//       reset();
//     }
//   }, [feature, type, reset, isEdit, isView]);

//   const onSubmit: SubmitHandler<FormData> = async (data) => {
//     try {
//       const formData = new FormData();

//       // ✅ Append fields correctly
//       formData.append("title", data.title);
//       formData.append("short_description", data.short_description || "");
//       formData.append("description", data.description || "");
//       formData.append("category_id", String(data.category_id));
//       formData.append("file_type", data.file_type);

//       if (data.image instanceof File) {
//         formData.append("image", data.image);
//       } else if (typeof data.image === "string" && data.image.trim() !== "") {
//         formData.append("image", data.image);
//       }

//       const method = isEdit ? "POST" : "POST";
//       const url = isEdit
//         ? `${CATEGORY_FEATURE_API}/${feature?.id}`
//         : CATEGORY_FEATURE_API;

//       const res = await fetch(url, {
//         method,
//         headers: {
//           Authorization: `Bearer ${token}`,
//           Accept: "application/json",
//         },
//         body: formData,
//       });

//       const result = await res.json();

//       onClose();
//     } catch (err) {
//       console.error("❌ Submission error:", err);
//       alert("Something went wrong while saving category feature.");
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
//       <div className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6">
//         <h2 className="text-xl font-bold mb-4">
//           {isView
//             ? "View Category Feature"
//             : isEdit
//             ? "Edit Category Feature"
//             : "Add Category Feature"}
//         </h2>

//         <form
//           onSubmit={handleSubmit(onSubmit)}
//           className="space-y-4 max-h-[75vh] overflow-y-auto"
//         >
//           {/* Title */}
//           <div>
//             <Label>Title</Label>
//             {isView ? (
//               <p className="text-gray-700">{watch("title")}</p>
//             ) : (
//               <Controller
//                 name="title"
//                 control={control}
//                 render={({ field }) => <Input {...field} placeholder="Title" />}
//               />
//             )}
//           </div>

//           {/* Short Description */}
//           <div>
//             <Label>Short Description</Label>
//             {isView ? (
//               <p className="text-gray-700">{watch("short_description")}</p>
//             ) : (
//               <Controller
//                 name="short_description"
//                 control={control}
//                 render={({ field }) => (
//                   <Textarea {...field} placeholder="Short Description" />
//                 )}
//               />
//             )}
//           </div>

//           {/* Description */}
//           <div>
//             <Label>Description</Label>
//             {isView ? (
//               <p className="text-gray-700 whitespace-pre-line">
//                 {watch("description")}
//               </p>
//             ) : (
//               <Controller
//                 name="description"
//                 control={control}
//                 render={({ field }) => (
//                   <Textarea {...field} placeholder="Full Description" />
//                 )}
//               />
//             )}
//           </div>

//           {/* Category */}
//           <div>
//             <Label>Category</Label>
//             {isView ? (
//               <p className="text-gray-700">
//                 {
//                   categories.find((c) => Number(c.id) === watch("category_id"))
//                     ?.name
//                 }
//               </p>
//             ) : (
//               <Controller
//                 name="category_id"
//                 control={control}
//                 render={({ field }) => (
//                   <CustomSelect
//                     options={categories.map((c) => ({
//                       label: c.name,
//                       value: String(c.id),
//                     }))}
//                     hasMore={hasMoreCategory}
//                     loading={categoryLoading}
//                     onLoadMore={loadMoreCategory}
//                     value={String(field.value || "")}
//                     onChange={(val) => field.onChange(Number(val))}
//                     placeholder="Select category..."
//                   />
//                 )}
//               />
//             )}
//           </div>

//           {/* File Type */}
//           {!isView && (
//             <div>
//               <Label>File Type</Label>
//               <Controller
//                 name="file_type"
//                 control={control}
//                 render={({ field }) => (
//                   <CustomSelect
//                     options={[
//                       { label: "File", value: "file" },
//                       { label: "URL", value: "url" },
//                     ]}
//                     value={field.value}
//                     onChange={field.onChange}
//                     placeholder="Select file type"
//                   />
//                 )}
//               />
//             </div>
//           )}

//           {/* Image or URL */}
//           {/* Image or URL */}
//           <div>
//             <Label>Image</Label>
//             {isView ? (
//               typeof watch("image") === "string" &&
//               watch("image") && (
//                 <img
//                   src={watch("image") ?? ""}
//                   alt="Feature"
//                   className="rounded-lg mt-2 max-w-full object-contain max-h-[400px]"
//                 />
//               )
//             ) : fileType === "file" ? (
//               <Controller
//                 name="image"
//                 control={control}
//                 render={({ field }) => (
//                   <>
//                     {typeof watch("image") === "string" && watch("image") ? (
//                       <div>
//                         <img
//                           src={watch("image") ?? ""}
//                           alt="Feature"
//                           className="rounded-lg mt-2 max-h-48 object-cover"
//                         />
//                         <button
//                           onClick={() => field.onChange("")}
//                           className="bg-transparent"
//                         >
//                           Remove
//                         </button>
//                       </div>
//                     ) : (
//                       <FileUpload
//                         file={
//                           field.value instanceof File
//                             ? field.value
//                             : typeof field.value === "string"
//                             ? field.value
//                             : ""
//                         }
//                         onChange={field.onChange}
//                       />
//                     )}
//                   </>
//                 )}
//               />
//             ) : (
//               <Controller
//                 name="image"
//                 control={control}
//                 render={({ field }) => (
//                   <Input
//                     {...field}
//                     value={typeof field.value === "string" ? field.value : ""}
//                     placeholder="Enter image/video URL"
//                   />
//                 )}
//               />
//             )}
//           </div>

//           {/* Buttons */}
//           <div className="flex justify-end gap-2 pt-4 border-t border-gray-200">
//             <Button type="button" variant="outline" onClick={onClose}>
//               Close
//             </Button>
//             {!isView && (
//               <Button type="submit" disabled={isSubmitting}>
//                 {isEdit ? "Update" : "Add"}
//               </Button>
//             )}
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

"use client";

import React, { useEffect } from "react";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CATEGORY_FEATURE_API } from "@/api/api";
import { CategoryFeaturesItem } from "@/hooks/cms/blogs/useCategoryFeatures";
import CustomSelect from "@/components/shared/custom/CustomSelect";
import FileUpload from "@/components/shared/custom/FileUpload";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { useInfiniteInventoryCategory } from "@/hooks/useInfiniteInventoryCategory";
import { X } from "lucide-react";
import useCheckPermission from "@/hooks/useCheckPermission";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  short_description: z.string().optional(),
  description: z.string().optional(),
  category_id: z.union([z.number(), z.null()]),
  file_type: z.enum(["file", "url"]).default("file").unwrap(),
  image: z
    .union([z.instanceof(File), z.string()])
    .nullable()
    .optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  feature: CategoryFeaturesItem | null;
  type: "add" | "edit" | "view";
}

export default function AddCategoryFeature({
  isOpen,
  onClose,
  feature,
  type,
}: Props) {
  const { checkAccess } = useCheckPermission();
  const listCategory = checkAccess("category.list");
  const {
    categories,
    hasMore: hasMoreCategory,
    loadMore: loadMoreCategory,
    loading: categoryLoading,
  } = useInfiniteInventoryCategory({ hasPermission: listCategory });
  const { token } = useSelector((state: RootState) => state.user);
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { isSubmitting, errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      short_description: "",
      description: "",
      image: null,
      category_id: null,
      file_type: "file",
    },
  });

  const fileType = watch("file_type");
  const imageValue = watch("image");
  const isEdit = type === "edit";
  const isView = type === "view";

  useEffect(() => {
    if (feature && (isEdit || isView)) {
      reset({
        title: feature.title,
        short_description: feature.short_description || "",
        description: feature.description || "",
        image: feature.image || null,
        category_id: feature.category_id,
        file_type: feature.file_type,
      });
    } else {
      reset({
        title: "",
        short_description: "",
        description: "",
        image: null,
        category_id: null,
        file_type: "file",
      });
    }
  }, [feature, type, reset, isEdit, isView]);

  const handleClose = () => {
    reset({
      title: "",
      short_description: "",
      description: "",
      image: null,
      category_id: null,
      file_type: "file",
    });
    onClose();
  };

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    try {
      const formData = new FormData();

      formData.append("title", data.title);
      formData.append("short_description", data.short_description || "");
      formData.append("description", data.description || "");
      formData.append("category_id", String(data.category_id));
      formData.append("file_type", data.file_type);

      if (data.image instanceof File) {
        formData.append("image", data.image);
      } else if (typeof data.image === "string" && data.image.trim() !== "") {
        formData.append("image", data.image);
      }

      const method = "POST";
      const url = isEdit
        ? `${CATEGORY_FEATURE_API}/${feature?.id}`
        : CATEGORY_FEATURE_API;

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await res.json();

      handleClose();
    } catch (err) {
      console.error("❌ Submission error:", err);
      alert("Something went wrong while saving category feature.");
    }
  };

  const removeImage = () => {
    setValue("image", null);
  };

  if (!isOpen) return null;
  console.log(watch("category_id"), feature);

  return (
    <div className="fixed inset-0 bg-orange-50/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {isView
              ? "View Category Feature"
              : isEdit
              ? "Edit Category Feature"
              : "Add Category Feature"}
          </h2>
        </div>

        {/* Form Content */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex-1 overflow-y-auto px-6 py-6"
        >
          <div className="space-y-6">
            {/* Title */}
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                Title <span className="text-red-500">*</span>
              </Label>
              {isView ? (
                <p className="text-gray-900 text-base">{watch("title")}</p>
              ) : (
                <>
                  <Controller
                    name="title"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Enter title"
                        className="w-full"
                      />
                    )}
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.title.message}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Short Description */}
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                Short Description
              </Label>
              {isView ? (
                <p className="text-gray-900 text-base">
                  {watch("short_description") || "N/A"}
                </p>
              ) : (
                <Controller
                  name="short_description"
                  control={control}
                  render={({ field }) => (
                    <Textarea
                      {...field}
                      placeholder="Enter short description"
                      rows={3}
                      className="w-full resize-none"
                    />
                  )}
                />
              )}
            </div>

            {/* Description */}
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                Description
              </Label>
              {isView ? (
                <p className="text-gray-900 text-base whitespace-pre-line">
                  {watch("description") || "N/A"}
                </p>
              ) : (
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <Textarea
                      {...field}
                      placeholder="Enter full description"
                      rows={5}
                      className="w-full resize-none"
                    />
                  )}
                />
              )}
            </div>

            {/* Category */}
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                Category
              </Label>
              {isView ? (
                <p className="text-gray-900 text-base">
                  {feature?.category?.name || "N/A"}
                </p>
              ) : (
                <Controller
                  name="category_id"
                  control={control}
                  render={({ field }) => (
                    <CustomSelect
                      options={categories.map((c) => ({
                        label: c.name,
                        value: String(c.id),
                      }))}
                      hasMore={hasMoreCategory}
                      loading={categoryLoading}
                      onLoadMore={loadMoreCategory}
                      value={String(field.value || "")}
                      onChange={(val) => field.onChange(Number(val))}
                      placeholder="Select category..."
                    />
                  )}
                />
              )}
            </div>

            {/* File Type */}
            {!isView && (
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                  File Type
                </Label>
                <Controller
                  name="file_type"
                  control={control}
                  render={({ field }) => (
                    <CustomSelect
                      options={[
                        { label: "File Upload", value: "file" },
                        { label: "URL", value: "url" },
                      ]}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select file type"
                    />
                  )}
                />
              </div>
            )}

            {/* Image */}
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                Image
              </Label>
              {isView ? (
                typeof imageValue === "string" && imageValue ? (
                  <div className="relative inline-block">
                    <img
                      src={imageValue}
                      alt="Feature"
                      className="rounded-lg max-w-full object-contain max-h-80 border border-gray-200"
                    />
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No image available</p>
                )
              ) : (
                <>
                  {typeof imageValue === "string" && imageValue ? (
                    <div className="relative inline-block">
                      <img
                        src={imageValue}
                        alt="Feature"
                        className="rounded-lg max-h-60 object-contain border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-colors"
                        title="Remove image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : fileType === "file" ? (
                    <Controller
                      name="image"
                      control={control}
                      render={({ field }) => (
                        <FileUpload
                          file={
                            field.value instanceof File
                              ? field.value
                              : typeof field.value === "string"
                              ? field.value
                              : ""
                          }
                          onChange={field.onChange}
                        />
                      )}
                    />
                  ) : (
                    <Controller
                      name="image"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          value={
                            typeof field.value === "string" ? field.value : ""
                          }
                          placeholder="Enter image URL (e.g., https://example.com/image.jpg)"
                          className="w-full"
                        />
                      )}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </form>

        {/* Footer Buttons */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="px-6"
          >
            {isView ? "Close" : "Cancel"}
          </Button>
          {!isView && (
            <Button
              type="submit"
              onClick={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              className="px-6 bg-orange-600 hover:bg-orange-700 text-white"
            >
              {isSubmitting ? "Saving..." : isEdit ? "Update" : "Add"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
