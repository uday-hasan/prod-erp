import SingleDraft from "@/components/draft/SingleDraft";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return <SingleDraft id={Number(id)} />;
};

export default page;
