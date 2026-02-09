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
import { ICustomer, useCustomers } from "@/hooks/useCustomers";

type SalesCustomerSidebarProps = {
    hasPermission: boolean;
    selectedCustomer: ICustomer | null;
    onSelect: (customer: ICustomer) => void;
};

const SalesCustomerSidebar = ({ hasPermission, selectedCustomer, onSelect }: SalesCustomerSidebarProps) => {
    const [open, setOpen] = useState(false);
    const { data: customers, loading, filters, setFilters } = useCustomers({
        hasPermission,
        searchField: "name",
    });

    const handleSelect = (customer: ICustomer) => {
        onSelect(customer);
        setOpen(false);
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="primary" className="w-full md:w-auto py-5">
                    {selectedCustomer ? `Customer: ${selectedCustomer.name}` : "Select Customer"}
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-lg">
                <SheetHeader>
                    <SheetTitle>Select Customer</SheetTitle>
                    <SheetDescription>Quickly search and pick a customer to filter sales data.</SheetDescription>
                </SheetHeader>
                <div className="p-4 space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                            value={filters.name ?? ""}
                            onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
                            placeholder="Search customer by name..."
                            className="pl-9"
                        />
                    </div>

                    <div className="max-h-[65vh] overflow-y-auto space-y-2">
                        {loading ? (
                            <div className="flex items-center justify-center py-10 text-sm text-gray-500">
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading customers...
                            </div>
                        ) : customers && customers.length ? (
                            customers.map((customer) => (
                                <button
                                    key={customer.id}
                                    onClick={() => handleSelect(customer)}
                                    className={`w-full text-left border rounded-lg p-3 transition hover:border-orange-400 ${
                                        selectedCustomer?.id === customer.id ? "border-orange-500 bg-orange-50" : "border-gray-200"
                                    }`}
                                >
                                    <p className="font-medium text-gray-900">{customer.name}</p>
                                    <p className="text-sm text-gray-600">
                                        {customer.company_name || customer.email || "No company info"}
                                    </p>
                                    <p className="text-xs text-gray-400">{customer.phone || "No phone"}</p>
                                </button>
                            ))
                        ) : (
                            <p className="text-center text-sm text-gray-500 py-6">No customers found.</p>
                        )}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default SalesCustomerSidebar;


