"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="flex h-screen flex-col items-center justify-center bg-orange-50 px-4 text-center">
      <div className="flex flex-col items-center">
        <div className="flex items-center justify-center w-28 h-28 rounded-full bg-orange-100 text-orange-600 shadow-md">
          <AlertTriangle size={60} />
        </div>
        <h1 className="mt-6 text-6xl font-bold text-orange-700">404</h1>
        <p className="mt-2 text-lg text-orange-600">
          Oops! The page you’re looking for doesn’t exist.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-2xl bg-orange-600 px-6 py-3 text-white font-semibold shadow-md hover:bg-orange-700 transition"
        >
          Go Back Home
        </Link>
      </div>
    </main>
  );
}
