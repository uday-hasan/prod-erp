"use client";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCmsBlog } from "@/hooks/cms/blogs/useCmsBlogs";
import {
  Loader2,
  Plus,
  Eye,
  Trash2,
  ImageOff,
  PenSquare,
  EyeIcon,
} from "lucide-react";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import { useRouter } from "next/navigation";
import CustomInput from "@/components/shared/custom/CustomInput";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

const sanitizeHtml = (html: string) => {
  if (typeof html !== "string") return "";
  return html.replace(
    /<(script|iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi,
    ""
  );
};

const BlogContainer = () => {
  const { checkAccess } = useCheckPermission();
  const createBlog = checkAccess("blog.create");
  const listBlog = checkAccess("blog.list");
  const editBlog = checkAccess("blog.update");
  const viewBlog = checkAccess("blog.view");
  const deleteBlog = checkAccess("blog.delete");
  const {
    loading,
    data: blogs,
    total: totalData,
    handleDelete,
    perPage,
    page,
    setPage,
    filters,
    setFilters,
  } = useCmsBlog({ hasPermission: listBlog, searchField: "title" });

  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {listBlog ? (
        <div className="w-full">
          {(listBlog || createBlog) && (
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Blog Management
                </h1>
                {listBlog && (
                  <CustomInput
                    name="name"
                    placeholder="Search blogs"
                    value={filters.title}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, title: e.target.value }))
                    }
                  />
                )}
              </div>
              {createBlog && (
                <Button
                  className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold"
                  onClick={() => router.push("/website/blogs/create")}
                >
                  <Plus className="mr-2 h-5 w-5" />
                  New Blog
                </Button>
              )}
            </div>
          )}

          {loading ? (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <Loader2 className="animate-spin text-orange-500 w-16 h-16 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">Loading blogs...</p>
              </div>
            </div>
          ) : !blogs || blogs?.length === 0 ? (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center max-w-md px-4">
                <div className="w-32 h-32 mx-auto mb-6 bg-orange-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-16 h-16 text-orange-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-800 mb-3">
                  No Blogs Yet
                </h2>
                <p className="text-gray-600 mb-8">
                  Create your first blog post to get started
                </p>
                <Button
                  className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg text-base font-semibold"
                  onClick={() => router.push("/website/blogs/create")}
                >
                  <Plus className="mr-2 h-5 w-5" />
                  Create Blog
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {blogs?.map((blog: any) => (
                <div
                  key={blog.id}
                  className="flex flex-col h-full bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Fixed height image section */}
                  <div className="h-48 w-full bg-gray-100 flex items-center justify-center overflow-hidden mb-3">
                    {blog.image ? (
                      <img
                        src={
                          typeof blog.image === "string"
                            ? blog.image
                            : URL.createObjectURL(blog.image)
                        }
                        alt={blog.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-gray-400">
                        <ImageOff className="w-12 h-12 mb-2" />
                        <p className="text-sm">No image</p>
                      </div>
                    )}
                  </div>

                  {/* Content section with fixed structure */}
                  <div className="flex flex-col flex-1 px-5 pb-5 gap-1">
                    {/* Title - fixed height with line clamp */}
                    <div className="">
                      <h3 className="text-lg font-bold text-gray-900 line-clamp-1 min-h-[1.5rem]">
                        {blog.title}
                      </h3>

                      {/* SLUG */}
                      {/* {blog.slug && (
                    <p className="text-xs text-orange-600 mt-1 truncate">
                      /{blog.slug}
                    </p>
                  )} */}
                    </div>

                    {/* Short description - fixed height */}
                    {blog.short_description && (
                      <p className="text-sm text-gray-600 line-clamp-1 mb- min-h-[1.5rem]">
                        {blog.short_description}
                      </p>
                    )}

                    {/* Description - fixed height */}
                    <div className="flex-1 mb-">
                      <div
                        className="text-sm text-gray-500 line-clamp-1"
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(blog.description),
                        }}
                      />
                    </div>

                    {/* Status badge */}
                    {/* <div className="mb-4">
                  <span
                    className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                      blog.status === "published"
                        ? "bg-green-100 text-green-700"
                        : blog.status === "draft"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {blog.status}
                  </span>
                </div> */}

                    {/* Action buttons - always at bottom */}
                    <div className="flex gap-3 mt-1">
                      {viewBlog && (
                        <Button
                          variant="outline"
                          className="border-blue-300 text-blue-600 hover:bg-blue-50 rounded-lg px-4"
                          onClick={() =>
                            router.push(`/website/blogs/blog/${blog.id}`)
                          }
                          title="See Details"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </Button>
                      )}
                      {editBlog && (
                        <Button
                          variant="outline"
                          className="border-amber-300 text-amber-600 hover:bg-amber-50 rounded-lg px-4"
                          onClick={() =>
                            router.push(`/website/blogs/blog/${blog.id}/edit`)
                          }
                          title="Edit"
                        >
                          <PenSquare className="h-4 w-4" />
                        </Button>
                      )}
                      {deleteBlog && (
                        <Button
                          variant="outline"
                          title="Delete"
                          className="border-red-300 text-red-600 hover:bg-red-50 rounded-lg px-4"
                          onClick={() => handleDelete(blog.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <CustomPagination
            page={page}
            setPage={setPage}
            totalPages={Math.ceil(totalData / perPage)}
            totalData={totalData}
          />
        </div>
      ) : (
        <Unauthorized requiredPermission="blog.list" />
      )}
    </div>
  );
};

export default BlogContainer;
