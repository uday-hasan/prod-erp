"use client";

import { useEffect } from "react";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <html>
            <body className="min-h-screen flex items-center justify-center bg-orange-50 px-4">
                <div className="w-full max-w-md rounded-2xl bg-white shadow-lg border border-orange-200 p-8">
                    <div className="flex flex-col items-center text-center space-y-5">
                        {/* Icon */}
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100">
                            <span className="text-2xl">⚠️</span>
                        </div>

                        {/* Title */}
                        <h2 className="text-xl font-semibold text-orange-800">
                            Something went wrong
                        </h2>

                        {/* Description */}
                        <p className="text-sm text-orange-700 leading-relaxed">
                            An unexpected error occurred while loading this page.
                            You can try again or reload the page.
                        </p>

                        {/* Actions */}
                        <div className="flex w-full flex-col gap-3 pt-2">
                            <button
                                onClick={() => reset()}
                                className="w-full rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-2"
                            >
                                Try again
                            </button>

                            <button
                                onClick={() => window.location.reload()}
                                className="w-full rounded-lg border border-orange-300 bg-orange-100 px-4 py-2.5 text-sm font-medium text-orange-800 transition hover:bg-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:ring-offset-2"
                            >
                                Reload page
                            </button>
                        </div>
                    </div>
                </div>
            </body>
        </html>
    );
}
