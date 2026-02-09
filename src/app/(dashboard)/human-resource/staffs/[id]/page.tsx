import ReadStaff from "@/components/human-resource/ReadStaff";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: number }> }) => {
  const id = (await params).id;
  return (
    <div>
      <ReadStaff id={id} />
    </div>
  );
};

export default page;
