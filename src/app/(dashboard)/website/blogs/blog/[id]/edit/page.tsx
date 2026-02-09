import EditBlog from "@/components/website/blogs/blog/EditBlog";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return (
    <div>
      <EditBlog id={id} />
    </div>
  );
};

export default page;
