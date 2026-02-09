import React, { ReactNode } from "react";

interface CustomPageLayoutProps {
    title: string;
    subtitle?: string;
    statsCards?: ReactNode;
    filtersAndActions?: ReactNode;
    children: ReactNode;
}

export function CustomPageLayout({
    title,
    subtitle,
    statsCards,
    filtersAndActions,
    children,
}: CustomPageLayoutProps) {
    return (
        <div className="min-h-screen bg-gray-50">
            <div className="">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
                    {subtitle && <p className="text-gray-600">{subtitle}</p>}
                </div>

                {/* Stats Cards */}
                {statsCards && <div className="mb-8">{statsCards}</div>}

                {/* Filters & Actions */}
                {filtersAndActions && <div className="mb-6">{filtersAndActions}</div>}

                {/* Main Content (Table) */}
                {children}
            </div>
        </div>
    );
}
