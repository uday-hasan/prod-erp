"use client";

import { useState } from "react";
import { Loader2, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { IStaff, useStaff } from "@/hooks/human-resource/useStaff";

type SalesPersonSidebarProps = {
    hasPermission: boolean;
    selectedSalesPerson: IStaff | null;
    onSelect: (staff: IStaff) => void;
};

const SalesPersonSidebar = ({ hasPermission, selectedSalesPerson, onSelect }: SalesPersonSidebarProps) => {
    const [open, setOpen] = useState(false);
    const { data: staff, loading, filters, setFilters } = useStaff({
        hasPermission,
        salesPerson: true,
    });

    const staffList = staff ?? [];

    const handleSelect = (item: IStaff) => {
        onSelect(item);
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
                    <SheetDescription>Filter sales performance by individual team members.</SheetDescription>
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
                            staffList.map((staffItem) => (
                                <button
                                    key={staffItem.id}
                                    onClick={() => handleSelect(staffItem)}
                                    className={`w-full text-left border rounded-lg p-3 transition hover:border-orange-400 ${
                                        selectedSalesPerson?.id === staffItem.id ? "border-orange-500 bg-orange-50" : "border-gray-200"
                                    }`}
                                >
                                    <p className="font-medium text-gray-900">{staffItem.name}</p>
                                    <p className="text-sm text-gray-600">{staffItem.email || staffItem.username || "No email"}</p>
                                    <p className="text-xs text-gray-400">{staffItem.phone || "No phone"}</p>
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

export default SalesPersonSidebar;


