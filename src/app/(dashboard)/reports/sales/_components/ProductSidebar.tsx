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
import { Product, useProducts } from "@/hooks/inventory/useProducts";

type SalesProductSidebarProps = {
    hasPermission: boolean;
    selectedProduct: Product | null;
    onSelect: (product: Product) => void;
    disabled?: boolean;
};

const SalesProductSidebar = ({ hasPermission, selectedProduct, onSelect, disabled = false }: SalesProductSidebarProps) => {
    const [open, setOpen] = useState(false);
    const { data: products, loading, filters, setFilters } = useProducts({
        hasPermission,
        perPage: 50,
    });

    const productList = products ?? [];

    const handleSelect = (product: Product) => {
        onSelect(product);
        setOpen(false);
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button
                    variant="primary"
                    className="w-full md:w-auto py-5"
                    disabled={disabled}
                >
                    {selectedProduct ? `Product: ${selectedProduct.name}` : "Select Product"}
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-lg">
                <SheetHeader>
                    <SheetTitle>Select Product</SheetTitle>
                    <SheetDescription>Search and pick a product to view its sales.</SheetDescription>
                </SheetHeader>
                <div className="p-4 space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                            value={filters.name ?? ""}
                            onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
                            placeholder="Search product..."
                            className="pl-9"
                        />
                    </div>

                    <div className="max-h-[65vh] overflow-y-auto space-y-2">
                        {loading ? (
                            <div className="flex items-center justify-center py-10 text-sm text-gray-500">
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading products...
                            </div>
                        ) : productList.length ? (
                            productList.map((product) => (
                                <button
                                    key={product.id}
                                    onClick={() => handleSelect(product)}
                                    className={`w-full text-left border rounded-lg p-3 transition hover:border-orange-400 ${selectedProduct?.id === product.id ? "border-orange-500 bg-orange-50" : "border-gray-200"
                                        }`}
                                >
                                    <p className="font-medium text-gray-900">{product.name}</p>
                                    <p className="text-sm text-gray-600">
                                        {product.sku ? `SKU: ${product.sku}` : product.product_type}
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        {product.category?.name ?? "No category"} • {product.brand?.name ?? "No brand"}
                                    </p>
                                </button>
                            ))
                        ) : (
                            <p className="text-center text-sm text-gray-500 py-6">No products found.</p>
                        )}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default SalesProductSidebar;


