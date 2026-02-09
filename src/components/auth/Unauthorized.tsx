"use client";
import { Home } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

const Unauthorized = ({
  requiredPermission,
}: {
  requiredPermission: string;
}) => {
  const router = useRouter();
  return (
    <div className="bg- rounded-xl overflow-hidden">
      <div className="px-6 py-16 text-center">
        <div className="flex flex-col items-center">
          <div className="mb-6 relative">
            <div className="absolute inset-0 bg-orange-200 rounded-full blur-2xl opacity-30 animate-pulse"></div>
            <svg
              className="h-20 w-20 text-orange-500 relative z-10"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-orange-700 mb-2">
            Access Restricted
          </h1>
          <p className="text-orange-600 mb-6 max-w-md">
            You don't have permission to view this page. Please contact your
            administrator if you believe this is an error.
          </p>
          <div className="inline-flex items-center rounded-full bg-orange-50 border-2 border-orange-200 px-6 py-3 mb-6">
            <svg
              className="h-5 w-5 text-orange-600 mr-2"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm font-semibold text-orange-800">
              Required Permission: {requiredPermission}
            </span>
          </div>
          <button
            onClick={() => router.push("/")}
            className="rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white px-4 py-3 font-bold flex justify-center gap-2 transition-colors cursor-pointer items-center"
          >
            <Home size={18} />
            Go to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
