import EditMedia from "@/components/website/media/EditMedia";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return (
    <div>
      <EditMedia id={id} />
    </div>
  );
};

export default page;
