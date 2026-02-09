"use client";
import { BLOGS_API } from "@/api/api";
import { CmsBlogItem } from "@/hooks/cms/blogs/useCmsBlogs";
import { RootState } from "@/redux/rootReducer";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Loader2,
  Tag,
  Folder,
  Eye,
  EyeOff,
} from "lucide-react";
import { useRouter } from "next/navigation";
import parse from "html-react-parser";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

const SingleBlog = ({ id }: { id: string }) => {
  const { token } = useSelector((state: RootState) => state.user);
  const [blog, setBlog] = useState<CmsBlogItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();
  const { checkAccess } = useCheckPermission();
  const viewBlog = checkAccess("blog.view");
  useEffect(() => {
    if (!viewBlog) {
      return;
    }
    (async () => {
      try {
        setLoading(true);
        const response = await fetch(`${BLOGS_API}/${id}`, {
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          setBlog(null);
          return;
        }

        const result = await response.json();
        if (result.success) {
          setBlog(result.data);
        } else {
          setBlog(null);
        }
      } catch (error) {
        console.error("Error fetching blog:", error);
        setBlog(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="animate-spin text-orange-600 w-16 h-16 mx-auto mb-4" />
          <p className="text-gray-700 text-lg font-medium">
            Loading blog post...
          </p>
        </div>
      </div>
    );
  }

  if (!viewBlog) {
    return <Unauthorized requiredPermission="blog.view" />;
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 mx-auto mb-6 bg-orange-50 rounded-full flex items-center justify-center">
            <svg
              className="w-12 h-12 text-orange-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Blog Not Found
          </h2>
          <p className="text-gray-600 mb-8 text-base leading-relaxed">
            The blog post you're looking for doesn't exist or has been removed
            from our system.
          </p>
          <button
            className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-lg text-base font-semibold inline-flex items-center transition-all shadow-sm hover:shadow-md"
            onClick={() => router.back()}
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const isPublished = blog.status === "published";

  return (
    <div className="min-h-screen bg-white">
      {/* Header Navigation */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-0 shadow-sm">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => router.back()}
            className="text-gray-700 hover:text-orange-600 font-medium inline-flex items-center transition-colors group"
          >
            <ArrowLeft className="mr-2 h-5 w-5 group-hover:-translate-x-1 transition-transform" />
            <span className="text-base">Back to Blogs</span>
          </button>
        </div>
      </div>

      {/* Hero Section with Featured Image */}
      {blog.image && (
        <div className="relative w-full h-64 sm:h-80 md:h-96 lg:h-[500px] bg-gray-100 overflow-hidden">
          <img
            src={
              typeof blog.image === "string"
                ? blog.image
                : URL.createObjectURL(blog.image)
            }
            alt={blog.title}
            className="w-full h-full object-cover"
          />
          {/* <div className="absolute inset-0 bg-black bg-opacity-20"></div> */}
        </div>
      )}

      {/* Main Content Container */}
      <div className="px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="">
          {/* Status Badge */}
          <div className="mb-6">
            <span
              className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold ${
                isPublished
                  ? "bg-green-50 text-green-700 border border-green-200"
                  : "bg-gray-100 text-gray-700 border border-gray-300"
              }`}
            >
              {isPublished ? (
                <Eye className="w-4 h-4 mr-2" />
              ) : (
                <EyeOff className="w-4 h-4 mr-2" />
              )}
              {isPublished ? "Published" : "Unpublished"}
            </span>
          </div>

          <div className="flex flex-col md:flex-row justify-between">
            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 leading-tight">
              {blog.title}
            </h1>
            {/* Categories & Tags */}
            {((blog.categories && blog.categories.length > 0) ||
              (blog.tags && blog.tags.length > 0)) && (
              <div className=" space-y-6 flex gap-10">
                {blog.categories && blog.categories.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Folder className="w-5 h-5 text-orange-600" />
                      <span className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                        Categories
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {blog.categories.map((cat) => (
                        <span
                          key={cat.id}
                          className="inline-flex items-center px-2 py-1 bg-orange-600 text-white rounded-full text-sm font-semibold hover:bg-orange-700 transition-colors cursor-pointer"
                        >
                          {cat.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {blog.tags && blog.tags.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Tag className="w-5 h-5 text-orange-600" />
                      <span className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                        Tags
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {blog.tags.map((tag) => (
                        <span
                          key={tag.id}
                          className="inline-flex items-center px-2 py-1 bg-orange-600 border-2 border-orange-600 text-white rounded-full text-sm font-semibold hover:bg-orange-50 transition-colors cursor-pointer"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Short Description */}
          {blog.short_description && (
            <p className="text-lg sm:text-xl text-gray-600 leading-relaxed mb-8 font-light">
              {blog.short_description}
            </p>
          )}

          {/* Meta Information */}
          <div className="flex flex-wrap gap-6 mb-8 pb-8 border-b border-gray-200">
            {blog.created_at && (
              <div className="flex items-center gap-3 text-gray-700">
                <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Published
                  </span>
                  <span className="text-sm font-semibold">
                    {new Date(blog.created_at).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            )}

            {blog.updated_at && blog.updated_at !== blog.created_at && (
              <div className="flex items-center gap-3 text-gray-700">
                <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Updated
                  </span>
                  <span className="text-sm font-semibold">
                    {new Date(blog.updated_at).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            )}

            {blog.created_by && (
              <div className="flex items-center gap-3 text-gray-700">
                <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center">
                  <User className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Author
                  </span>
                  <span className="text-sm font-semibold">
                    {blog.created_by}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Blog Content */}
          <div className="blog-content text-gray-800 leading-relaxed">
            {parse(blog.description || "")}
          </div>

          {/* Author Info Section */}
          {blog.updated_by && (
            <div className="mt-16 pt-8 border-t border-gray-200">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center">
                  <User className="w-8 h-8 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">
                    Last updated by
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {blog.updated_by}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SingleBlog;
