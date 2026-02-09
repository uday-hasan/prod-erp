import React from "react";
import SingleBlog from "@/components/website/blogs/blog/SingleBlog";

const Page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  return <SingleBlog id={id} />;
};

export default Page;
