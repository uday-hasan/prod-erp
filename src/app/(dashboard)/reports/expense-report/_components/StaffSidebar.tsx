"use client";

import { useState } from "react";
import { Loader2, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { IStaff, useStaff } from "@/hooks/human-resource/useStaff";

type StaffSidebarProps = {
    hasPermission: boolean;
    selectedStaff: IStaff | null;
    onSelect: (staff: IStaff) => void;
    label?: string;
};

const StaffSidebar = ({ hasPermission, selectedStaff, onSelect, label = "Select Staff" }: StaffSidebarProps) => {
    const [open, setOpen] = useState(false);
    const { data: staffList, loading, filters, setFilters } = useStaff({
        hasPermission,
    });

    const handleSelect = (staff: IStaff) => {
        onSelect(staff);
        setOpen(false);
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="primary" className="w-full md:w-auto py-5">
                    {selectedStaff ? `${selectedStaff.name}` : label}
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-lg">
                <SheetHeader>
                    <SheetTitle>Select Staff</SheetTitle>
                    <SheetDescription>Search and choose a staff member to load their expenses.</SheetDescription>
                </SheetHeader>
                <div className="p-4 space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                            value={filters.name ?? ""}
                            onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
                            placeholder="Search staff by name..."
                            className="pl-9"
                        />
                    </div>

                    <div className="max-h-[65vh] overflow-y-auto space-y-2">
                        {loading ? (
                            <div className="flex items-center justify-center py-10 text-sm text-gray-500">
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading staff...
                            </div>
                        ) : staffList && staffList.length ? (
                            staffList.map((staff) => (
                                <button
                                    key={staff.id}
                                    onClick={() => handleSelect(staff)}
                                    className={`w-full text-left border rounded-lg p-3 transition hover:border-orange-400 ${
                                        selectedStaff?.id === staff.id ? "border-orange-500 bg-orange-50" : "border-gray-200"
                                    }`}
                                >
                                    <p className="font-medium text-gray-900">{staff.name}</p>
                                    <p className="text-sm text-gray-600">{staff.email || "No email provided"}</p>
                                    <p className="text-xs text-gray-400">{staff.phone || "No phone"}</p>
                                </button>
                            ))
                        ) : (
                            <p className="text-center text-sm text-gray-500 py-6">No staff found.</p>
                        )}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default StaffSidebar;


