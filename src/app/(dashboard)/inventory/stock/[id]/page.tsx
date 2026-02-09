import ViewStock from "@/components/stock/ViewStock";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: number }> }) => {
  const id = (await params).id;
  return (
    <div>
      <ViewStock id={id} />
    </div>
  );
};

export default page;
