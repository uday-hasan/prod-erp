import React from "react";
import Meta from "@/components/settings/meta/Meta";

const page = () => {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Shop Settings</h1>
        <p className="text-sm text-gray-600">
          Manage your shop settings.
        </p>
      </div>
      <Meta />
    </div>
  );
};

export default page;
