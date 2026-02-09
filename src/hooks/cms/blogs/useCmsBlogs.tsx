"use client";
import { BLOGS_API } from "@/api/api";
import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { useResource } from "@/hooks/useResource";
import { title } from "process";
import { z } from "zod";

export const statusEnum = ["published", "unpublished"] as const;
export const fileTypeEnum = ["file", "url"] as const;

export const addBlogSchema = z.object({
  title: z.string().min(1, "Title is required"),
  short_description: z
    .string()
    .min(1, "Short description is required")
    .max(250, "Short description must be at most 250 characters"),
  description: z.string().min(1, "Description is required"),
  image: z.any().nullable(),

  // 👇 unwrap fixes optional type problem
  file_type: z.enum(fileTypeEnum).default("file").unwrap(),
  status: z.enum(statusEnum).default("published").unwrap(),

  blog_category_ids: z
    .array(z.number())
    .min(1, "At least one category is required"),
  blog_tag_ids: z.array(z.number()).min(1, "At least one tag is required"),
});

export type AddBlogForm = z.infer<typeof addBlogSchema>;

export interface CmsBlogItem extends AddBlogForm {
  id: number;
  categories: { id: number; name: string }[];
  tags: { id: number; name: string }[];
  created_at?: string;
  updated_at?: string;
  created_by?: string;
  updated_by?: string;
}

export function useCmsBlog({
  hasPermission,
  searchField = "title",
}: {
  hasPermission: boolean;
  searchField?: string;
}) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
    title: "",
  });

  const resource = useResource<CmsBlogItem>(BLOGS_API, {
    perPage: 20,
    searchField: searchField,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the blog permanently!",
      successText: "Blog deleted.",
      errorText: "Failed to delete blog",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
