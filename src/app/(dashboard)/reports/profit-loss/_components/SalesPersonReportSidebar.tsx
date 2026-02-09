"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { IStaff, useStaff } from "@/hooks/human-resource/useStaff";
import { Loader2, Search } from "lucide-react";

type SalesPersonReportSidebarProps = {
    hasPermission: boolean;
    selectedSalesPerson: IStaff | null;
    onSelect: (staff: IStaff) => void;
};

const SalesPersonReportSidebar = ({
    hasPermission,
    selectedSalesPerson,
    onSelect,
}: SalesPersonReportSidebarProps) => {
    const [open, setOpen] = useState(false);
    const { data: staffData, loading, filters, setFilters } = useStaff({
        hasPermission,
        salesPerson: true,
    });

    const staffList = staffData ?? [];

    const handleSelect = (staff: IStaff) => {
        onSelect(staff);
        setOpen(false);
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="primary" className="w-full md:w-auto py-5">
                    {selectedSalesPerson ? `Sales Person: ${selectedSalesPerson.name}` : "Select Sales Person"}
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-lg">
                <SheetHeader>
                    <SheetTitle>Select Sales Person</SheetTitle>
                    <SheetDescription>Quickly search and pick a sales person</SheetDescription>
                </SheetHeader>
                <div className="p-4 space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                            value={filters.name ?? ""}
                            onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
                            placeholder="Search sales person..."
                            className="pl-9"
                        />
                    </div>

                    <div className="max-h-[65vh] overflow-y-auto space-y-2">
                        {loading ? (
                            <div className="flex items-center justify-center py-10 text-sm text-gray-500">
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading sales people...
                            </div>
                        ) : staffList.length ? (
                            staffList.map((staff) => (
                                <button
                                    key={staff.id}
                                    onClick={() => handleSelect(staff)}
                                    className={`w-full text-left border rounded-lg p-3 transition hover:border-orange-400 ${selectedSalesPerson?.id === staff.id ? "border-orange-500 bg-orange-50" : "border-gray-200"}`}
                                >
                                    <p className="font-medium text-gray-900">{staff.name}</p>
                                    <p className="text-sm text-gray-600">
                                        {staff.email || staff.username || "No email"}
                                    </p>
                                    <p className="text-xs text-gray-400">{staff.phone || "No phone"}</p>
                                </button>
                            ))
                        ) : (
                            <p className="text-center text-sm text-gray-500 py-6">No sales person found.</p>
                        )}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default SalesPersonReportSidebar;

