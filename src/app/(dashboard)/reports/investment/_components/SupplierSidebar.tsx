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
import { SupplierInfo, useSuppliers } from "@/hooks/inventory/useSuppliers";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";
import CustomInput from "@/components/shared/custom/CustomInput";

type SupplierSidebarProps = {
    hasPermission: boolean;
    selectedSupplier: SupplierInfo | null;
    onSelect: (supplier: SupplierInfo) => void;
};

const SupplierSidebar = ({ hasPermission, selectedSupplier, onSelect }: SupplierSidebarProps) => {
    const [open, setOpen] = useState(false);
    const { data: suppliers, loading, filters, setFilters } = useSuppliers({
        hasPermission,
    });

    const handleSelect = (supplier: SupplierInfo) => {
        onSelect(supplier);
        setOpen(false);
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="primary" className="w-full md:w-auto py-5">
                    {selectedSupplier ? `Supplier: ${selectedSupplier.name}` : "Select Supplier"}
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-lg">
                <SheetHeader>
                    <SheetTitle>Select Supplier</SheetTitle>
                    <SheetDescription>Quickly search and pick a supplier to filter expense data.</SheetDescription>
                </SheetHeader>
                <div className="p-4 space-y-4">
                    <div className="flex items-end gap-2">
                        <div className="flex-[1]">
                            <CustomBasicSelect
                                className="py-5"
                                label="Select supplier type"
                                value={filters.type ?? "-1"}
                                onChange={(e) => setFilters((prev) => ({ ...prev, type: e as "-1" | "product" | "material" | "external" }))}
                                placeholder="Select supplier type..."
                                data={[
                                    {
                                        label: "All",
                                        value: "-1"
                                    },
                                    {
                                        label: "Product",
                                        value: "product"
                                    },
                                    {
                                        label: "Material",
                                        value: "material"
                                    },
                                    {
                                        label: "External",
                                        value: "external"
                                    },
                                ]}
                            />
                        </div>
                        <div className="flex-[2] relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <CustomInput
                                value={filters.name ?? ""}
                                onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
                                placeholder="Search supplier by name..."
                                className="pl-9"
                            />
                        </div>
                    </div>
                    <div className="max-h-[65vh] overflow-y-auto space-y-2">
                        {loading ? (
                            <div className="flex items-center justify-center py-10 text-sm text-gray-500">
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading suppliers...
                            </div>
                        ) : suppliers && suppliers.length ? (
                            suppliers.map((supplier) => (
                                <button
                                    key={supplier.id}
                                    onClick={() => handleSelect(supplier)}
                                    className={`w-full text-left border rounded-lg p-3 transition hover:border-orange-400 ${selectedSupplier?.id === supplier.id ? "border-orange-500 bg-orange-50" : "border-gray-200"
                                        }`}
                                >
                                    <p className="font-medium text-gray-900">{supplier.name}</p>
                                    <p className="text-sm text-gray-600">
                                        {supplier.company_name || supplier.email || "No company info"}
                                    </p>
                                    <p className="text-xs text-gray-400">{supplier.phone || "No phone"}</p>
                                </button>
                            ))
                        ) : (
                            <p className="text-center text-sm text-gray-500 py-6">No suppliers found.</p>
                        )}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default SupplierSidebar;

