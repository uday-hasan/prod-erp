import UpdateRole from "@/components/human-resource/UpdateRole";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const id = (await params).id;
  return (
    <div>
      <UpdateRole id={id} />
    </div>
  );
};

export default page;
