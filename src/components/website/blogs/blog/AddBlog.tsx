"use client";
import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { BLOGS_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { AddBlogForm, addBlogSchema } from "@/hooks/cms/blogs/useCmsBlogs";
import FileUpload from "@/components/shared/custom/FileUpload";
import CustomSelect from "@/components/shared/custom/CustomSelect";
import { useInfiniteBlogCategory } from "@/hooks/cms/blogs/useInfiniteBlogCategory";
import { useInfiniteBlogTags } from "@/hooks/cms/blogs/useInfiniteBlogTags";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

export default function AddBlog() {
  const { checkAccess } = useCheckPermission();
  const createBlog = checkAccess("blog.create");
  const listBlogCategory = checkAccess("blog-category.list");
  const listBlogTag = checkAccess("blog-tag.list");
  const { token } = useSelector((state: RootState) => state.user);
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<z.infer<typeof addBlogSchema>>({
    resolver: zodResolver(addBlogSchema),
    defaultValues: {
      title: "",
      short_description: "",
      description: "",
      image: null,
      file_type: "file",
      status: "published",
      blog_category_ids: [],
      blog_tag_ids: [],
    },
  });

  const [editorHtml, setEditorHtml] = useState<string>("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const {
    blogCategory: categories,
    hasMore: hasMoreCategory,
    loadMore: loadMoreCategory,
    loading: categoryLoading,
    setSearch: setCategorySearch,
  } = useInfiniteBlogCategory();
  const {
    blogTags,
    hasMore: hasMoreTag,
    loadMore: loadMoreTag,
    loading: tagLoading,
    setSearch: setTagSearch,
  } = useInfiniteBlogTags();

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }, { font: [] }, { size: [] }],
      ["bold", "italic", "underline", "strike"],
      [{ color: [] }, { background: [] }],
      [{ list: "ordered" }, { list: "bullet" }],
      ["blockquote", "code-block"],
      [{ align: [] }],
      ["link"],
      ["clean"],
    ],
  };

  const quillFormats = [
    "header",
    "font",
    "size",
    "bold",
    "italic",
    "underline",
    "strike",
    "color",
    "background",
    "list",
    "blockquote",
    "code-block",
    "align",
    "link",
  ];

  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | string>("");

  const handleFileChange = (file: File | string) => {
    setSelectedFile(file);
    setValue("image", file instanceof File ? file : null, {
      shouldValidate: true,
    });
  };

  const onSubmit = async (data: AddBlogForm) => {
    try {
      // Validate file vs URL cases
      if (
        data.file_type === "file" &&
        !(data.image === null || data.image instanceof File)
      ) {
        alert("Image must be a File or left empty (null).");
        return;
      }

      if (data.file_type === "url" && typeof data.image !== "string") {
        alert("Please enter a valid URL for image.");
        return;
      }

      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("short_description", data.short_description ?? "");
      formData.append("description", data.description ?? editorHtml ?? "");
      formData.append("status", data.status);

      data.blog_tag_ids.forEach((id: number) =>
        formData.append("blog_tag_ids[]", id.toString())
      );
      data.blog_category_ids.forEach((id: number) =>
        formData.append("blog_category_ids[]", id.toString())
      );

      // Handle image and file_type logic
      if (data.file_type === "file") {
        if (data.image instanceof File) {
          formData.append("image", data.image);
        } else {
          formData.append("image", "");
        }
      } else if (data.file_type === "url") {
        formData.append("image", data.image || "");
      }

      formData.append("file_type", data.file_type);

      const res = await fetch(BLOGS_API, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const json = await res.json();
      if (json.success) {
        Swal.fire({
          icon: "success",
          title: "Success",
          text: json.message || "Blog added successfully",
        });
        reset();
        setSelectedFile("");
        setEditorHtml("");
        setImagePreview(null);
        router.push("/cms/blogs");
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: json.message || "Blog addition failed",
        });
      }
    } catch (error: any) {
      console.error(error);
      alert(error?.message || "There was an error creating the blog");
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      {createBlog ? (
        <div className="">
          {/* Header Section */}
          <div className="mb-6 rounded-lg ">
            <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm mb-3 pb-3 px-6 rounded-lg ">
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
                  Add new Blog
                </h1>
              </div>
              <p className="text-sm md:text-base text-gray-600 ml-7">
                Create and publish blog content for your platform
              </p>
            </div>
          </div>

          <Card className="border border-gray-200 shadow-sm bg-white p-0">
            <CardContent className="p-0">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="grid grid-cols-5  border-b">
                  {/* Basic Information Section */}
                  <div className="p-6 md:p-8 border-gray-200 col-span-3">
                    <div className="flex items-center gap-2 mb-6">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <h2 className="text-lg font-semibold text-gray-900">
                        Basic Information
                      </h2>
                    </div>

                    <div className="space-y-6">
                      {/* Title */}
                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-2 block">
                          Blog Title <span className="text-orange-500">*</span>
                        </Label>
                        <Input
                          {...register("title")}
                          placeholder="Enter blog title"
                          className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                        />
                        {errors.title && (
                          <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                            <span>⚠</span> {String(errors.title.message)}
                          </p>
                        )}
                      </div>

                      {/* Short Description */}
                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-2 block">
                          Short Description
                        </Label>
                        <Textarea
                          {...register("short_description")}
                          rows={3}
                          placeholder="Brief summary of your blog post (max 250 words)"
                          className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 resize-none"
                        />
                        {errors.short_description && (
                          <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                            <span>⚠</span>{" "}
                            {String(errors.short_description.message)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Media & Settings Section */}
                  {/* Media & Settings Section */}
                  <div className="p-6 md:p-8 border-gray-200 col-span-2">
                    <div className="flex items-center gap-2 mb-6">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <h2 className="text-lg font-semibold text-gray-900">
                        Media
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                      {/* File Type Selector */}
                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-2 block">
                          Media Type <span className="text-orange-500">*</span>
                        </Label>
                        <Controller
                          control={control}
                          name="file_type"
                          render={({ field }) => (
                            <Select
                              value={field.value}
                              onValueChange={(val) => {
                                field.onChange(val);
                                setValue("file_type", val as "url" | "file");
                                if (val === "url") {
                                  setValue("image", null);
                                  setSelectedFile("");
                                } else {
                                  setValue("image", null);
                                }
                              }}
                            >
                              <SelectTrigger className="w-full rounded-lg border-2 border-orange-200 bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 placeholder-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50">
                                <SelectValue placeholder="Select media type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="file">File</SelectItem>
                                <SelectItem value="url">URL</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </div>

                      {/* Conditional Media Input */}
                      {watch("file_type") === "file" ? (
                        <div className="w-full">
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            Featured Image
                          </Label>
                          <FileUpload
                            file={selectedFile}
                            onChange={handleFileChange}
                            maxSizeMB={5}
                          />
                          {errors.image && (
                            <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                              <span>⚠</span> {String(errors.image.message)}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            Image URL
                          </Label>
                          <Input
                            type="url"
                            placeholder="Enter image URL"
                            {...register("image")}
                            className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                          />
                          {errors.image && (
                            <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                              <span>⚠</span> {String(errors.image.message)}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {/* Content Section */}
                <div className="p-6 md:p-8 border-b border-gray-200">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      Blog Content
                    </h2>
                  </div>

                  <div>
                    <Controller
                      control={control}
                      name="description"
                      render={({ field }) => (
                        <div className="border border-gray-300 rounded-lg overflow-hidden bg-white hover:border-orange-400 transition-colors">
                          <ReactQuill
                            theme="snow"
                            value={editorHtml}
                            onChange={(value) => {
                              setEditorHtml(value);
                              field.onChange(value);
                            }}
                            modules={quillModules}
                            formats={quillFormats}
                            placeholder="Write your blog content here..."
                            className="blog-editor"
                          />
                        </div>
                      )}
                    />
                    {errors.description && (
                      <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                        <span>⚠</span> {String(errors.description.message)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Categorization Section */}
                <div className="p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      Categorization & Publication
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Categories */}
                    <div>
                      <Label className="text-sm font-medium text-gray-700 mb-2 block">
                        Categories
                        <span className="text-orange-500">*</span>
                      </Label>
                      {listBlogCategory ? (
                        <Controller
                          control={control}
                          name="blog_category_ids"
                          render={({ field }) => (
                            <div className="space-y-3">
                              <CustomSelect
                                options={categories.map((c) => ({
                                  label: c.name,
                                  value: String(c.id),
                                }))}
                                value=""
                                onChange={(val) => {
                                  const id = Number(val);
                                  const alreadySelected =
                                    field.value?.includes(id);
                                  const newValue = alreadySelected
                                    ? field.value.filter((v) => v !== id)
                                    : [...(field.value || []), id];
                                  field.onChange(newValue);
                                }}
                                placeholder="Select category"
                                onSearchChange={setCategorySearch}
                                debounceMs={400}
                                hasMore={hasMoreCategory}
                                loading={categoryLoading}
                                minSearchLength={2}
                                onLoadMore={loadMoreCategory}
                              />

                              {field.value?.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-3 bg-orange-50 rounded-lg border border-orange-100">
                                  {field.value.map((id) => {
                                    const cat = categories.find(
                                      (c) => c.id === id
                                    );
                                    if (!cat) return null;
                                    return (
                                      <span
                                        key={id}
                                        className="inline-flex items-center gap-1.5 bg-white border border-orange-200 text-orange-700 px-3 py-1.5 rounded-md text-sm font-medium cursor-pointer hover:bg-orange-50 hover:border-orange-300 transition-all"
                                        onClick={() =>
                                          field.onChange(
                                            field.value.filter((v) => v !== id)
                                          )
                                        }
                                      >
                                        {cat.name}
                                        <span className="text-orange-500 hover:text-orange-700 font-bold">
                                          ×
                                        </span>
                                      </span>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}
                        />
                      ) : (
                        <p className="text-red-500">
                          You don't have permission to see categories
                        </p>
                      )}
                      {errors.blog_category_ids && (
                        <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                          <span>⚠</span>{" "}
                          {String(errors.blog_category_ids.message)}
                        </p>
                      )}
                    </div>

                    {/* Tags */}
                    <div>
                      <Label className="text-sm font-medium text-gray-700 mb-2 block">
                        Tags
                        <span className="text-orange-500">*</span>
                      </Label>
                      {listBlogTag ? (
                        <Controller
                          control={control}
                          name="blog_tag_ids"
                          render={({ field }) => (
                            <div className="space-y-3">
                              <CustomSelect
                                options={blogTags.map((t) => ({
                                  label: t.name,
                                  value: String(t.id),
                                }))}
                                value=""
                                onChange={(val) => {
                                  const id = Number(val);
                                  const alreadySelected =
                                    field.value?.includes(id);
                                  const newValue = alreadySelected
                                    ? field.value.filter((v) => v !== id)
                                    : [...(field.value || []), id];
                                  field.onChange(newValue);
                                }}
                                placeholder="Select tag"
                                onSearchChange={setTagSearch}
                                debounceMs={400}
                                hasMore={hasMoreTag}
                                loading={tagLoading}
                                minSearchLength={2}
                                onLoadMore={loadMoreTag}
                              />

                              {field.value?.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-3 bg-orange-50 rounded-lg border border-orange-100">
                                  {field.value.map((id) => {
                                    const tag = blogTags.find(
                                      (t) => t.id === id
                                    );
                                    if (!tag) return null;
                                    return (
                                      <span
                                        key={id}
                                        className="inline-flex items-center gap-1.5 bg-white border border-orange-200 text-orange-700 px-3 py-1.5 rounded-md text-sm font-medium cursor-pointer hover:bg-orange-50 hover:border-orange-300 transition-all"
                                        onClick={() =>
                                          field.onChange(
                                            field.value.filter((v) => v !== id)
                                          )
                                        }
                                      >
                                        {tag.name}
                                        <span className="text-orange-500 hover:text-orange-700 font-bold">
                                          ×
                                        </span>
                                      </span>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}
                        />
                      ) : (
                        <p className="text-red-500">
                          You don't have permission to see tags
                        </p>
                      )}
                      {errors.blog_tag_ids && (
                        <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                          <span>⚠</span> {String(errors.blog_tag_ids.message)}
                        </p>
                      )}
                    </div>

                    {/* Status */}
                    <div>
                      <Label className="text-sm font-medium text-gray-700 mb-2 block">
                        Publication Status{" "}
                        <span className="text-orange-500">*</span>
                      </Label>
                      <Controller
                        control={control}
                        name="status"
                        render={({ field }) => (
                          <Select
                            onValueChange={(v) => field.onChange(v)}
                            value={field.value}
                          >
                            <SelectTrigger className="w-full rounded-lg border-2 border-orange-200 bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 placeholder-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="published">
                                Published
                              </SelectItem>
                              <SelectItem value="unpublished">
                                Unpublished
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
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
                          setEditorHtml("");
                          setImagePreview(null);
                        }}
                        className="flex-1 sm:flex-none h-11 border-gray-300 hover:bg-gray-100"
                      >
                        Clear Form
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 sm:flex-none h-11 bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-orange-500 transition-colors"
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
                            Publishing...
                          </span>
                        ) : (
                          "Publish Blog"
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Unauthorized requiredPermission="blog.create" />
      )}

      <style jsx global>{`
        .blog-editor .ql-toolbar {
          background: #ffffff;
          border: none;
          border-bottom: 1px solid #e5e7eb;
          border-radius: 0;
        }
        .blog-editor .ql-container {
          min-height: 300px;
          border: none;
          font-size: 15px;
        }
        .blog-editor .ql-editor {
          min-height: 300px;
          padding: 16px;
        }
        .blog-editor .ql-editor.ql-blank::before {
          color: #9ca3af;
          font-style: normal;
        }
        @media (max-width: 768px) {
          .blog-editor .ql-container {
            min-height: 240px;
          }
          .blog-editor .ql-editor {
            min-height: 240px;
          }
        }
      `}</style>
    </div>
  );
}
