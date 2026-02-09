"use client";
import React, { useState } from "react";
import { ICustomer } from "@/hooks/useCustomers";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MapPin, Search, User, Phone, Building2, Check } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Address {
  id: number;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
}

interface SelectedCustomerData {
  customer: ICustomer;
  selectedAddressId: number | null;
  selectedAddress: Address | null;
}

interface SelectInvoiceCustomerProps {
  customers: ICustomer[];
  selectedCustomer: ICustomer | null;
  onSelect: (data: SelectedCustomerData) => void;
  loading?: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  addButton?: React.ReactNode;
}

const SelectInvoiceCustomer: React.FC<SelectInvoiceCustomerProps> = ({
  customers,
  selectedCustomer,
  onSelect,
  loading = false,
  searchQuery,
  onSearchChange,
  addButton,
}) => {
  const [open, setOpen] = useState(false);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [currentCustomer, setCurrentCustomer] = useState<ICustomer | null>(
    null
  );
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null
  );

  const handleCustomerDirectSelect = (customer: ICustomer) => {
    // Direct selection - use customer root data (no address selection)
    onSelect({
      customer: customer,
      selectedAddressId: null,
      selectedAddress: null,
    });
    setOpen(false);
  };

  const handleAddressModalOpen = (customer: ICustomer) => {
    setCurrentCustomer(customer);
    setAddressModalOpen(true);
  };

  const handleAddressSelect = (addressId: number) => {
    setSelectedAddressId(addressId);
  };

  const handleConfirmAddressSelection = () => {
    if (!currentCustomer || !selectedAddressId) return;

    const selectedAddress = currentCustomer.addresses?.find(
      (addr) => addr.id === selectedAddressId
    );

    onSelect({
      customer: currentCustomer,
      selectedAddressId: selectedAddressId,
      selectedAddress: selectedAddress || null,
    });
    setOpen(false);
    setAddressModalOpen(false);
    setSelectedAddressId(null);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            className="border-orange-300 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
          >
            <User className="h-4 w-4 mr-2" />
            Add Customer
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-full sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle className="text-orange-600">Select Customer</SheetTitle>
            <SheetDescription>
              Choose a customer for this invoice
            </SheetDescription>
          </SheetHeader>

          <div className="mt-4 space-y-4">
            {/* Search and Add Button */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search customers..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pl-10 border-orange-200 focus:border-orange-500"
                />
              </div>
              {addButton}
            </div>

            {/* Customer List */}
            <ScrollArea className="h-[calc(100vh-200px)]">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin h-8 w-8 border-4 border-orange-500 border-t-transparent rounded-full"></div>
                </div>
              ) : customers.length === 0 ? (
                <div className="text-center py-12">
                  <User className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">
                    No customers found
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    Try adjusting your search
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {customers.map((customer) => {
                    const addressCount = customer.addresses?.length || 0;

                    return (
                      <div
                        key={customer.id}
                        className="border rounded-lg p-4 cursor-pointer transition-all border-gray-200 hover:border-orange-300 hover:bg-orange-50/50"
                        onClick={() => handleCustomerDirectSelect(customer)}
                      >
                        <div className="flex justify-between items-start">
                          {/* Left Side - Customer Info */}
                          <div className="flex-1">
                            <div className="flex items-start gap-2 mb-2">
                              {customer.company_name && (
                                <Building2 className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                              )}
                              <div>
                                <p className="font-bold text-gray-900">
                                  {customer.company_name
                                    ? `${customer.company_name} - ${customer.name}`
                                    : customer.name}
                                </p>
                                {customer.phone && (
                                  <div className="flex items-center gap-1 mt-1">
                                    <Phone className="h-3 w-3 text-gray-500" />
                                    <p className="text-sm text-gray-600">
                                      {customer.phone}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right Side - Address Info */}
                          <div className="ml-4 flex-shrink-0">
                            {addressCount > 0 ? (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddressModalOpen(customer);
                                }}
                                className="flex items-center gap-2 px-3 py-1.5 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-lg transition-colors text-sm font-medium"
                              >
                                <MapPin className="h-4 w-4" />
                                <span>
                                  {addressCount}{" "}
                                  {addressCount === 1 ? "Address" : "Addresses"}
                                </span>
                              </button>
                            ) : (
                              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-500 rounded-lg text-sm">
                                <MapPin className="h-4 w-4" />
                                <span>Address</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>
        </SheetContent>
      </Sheet>

      {/* Address Selection Modal */}
      <Dialog open={addressModalOpen} onOpenChange={setAddressModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="text-orange-600">
              Select Delivery Address
            </DialogTitle>
            <DialogDescription>
              Choose an additional address for delivery
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-3">
              {currentCustomer?.addresses?.map((address, index) => {
                const isSelected = selectedAddressId === address.id;

                return (
                  <div
                    key={address.id}
                    onClick={() => handleAddressSelect(address.id)}
                    className={`relative border rounded-lg p-4 cursor-pointer transition-all ${
                      isSelected
                        ? "border-orange-500 bg-orange-50 ring-2 ring-orange-500"
                        : "border-gray-200 hover:border-orange-300 hover:bg-orange-50/50"
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-3 right-3">
                        <div className="bg-orange-500 text-white rounded-full p-1">
                          <Check className="h-4 w-4" />
                        </div>
                      </div>
                    )}

                    <div className="pr-8">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="h-4 w-4 text-orange-600" />
                        <h4 className="font-bold text-gray-900">
                          Address {index + 1}
                        </h4>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-xs font-semibold text-gray-500">
                            Contact Person
                          </span>
                          <p className="text-gray-900 font-medium">
                            {address.name}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-gray-500">
                            Phone
                          </span>
                          <p className="text-gray-900 font-medium">
                            {address.phone}
                          </p>
                        </div>
                        <div className="col-span-2">
                          <span className="text-xs font-semibold text-gray-500">
                            Address
                          </span>
                          <p className="text-gray-900 font-medium">
                            {address.address}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-gray-500">
                            City
                          </span>
                          <p className="text-gray-900 font-medium">
                            {address.city}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-gray-500">
                            State
                          </span>
                          <p className="text-gray-900 font-medium">
                            {address.state}
                          </p>
                        </div>
                        {address.postal_code && (
                          <div>
                            <span className="text-xs font-semibold text-gray-500">
                              Postal Code
                            </span>
                            <p className="text-gray-900 font-medium">
                              {address.postal_code}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>

          <div className="flex gap-2 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                setAddressModalOpen(false);
                setSelectedAddressId(null);
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmAddressSelection}
              disabled={!selectedAddressId}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
            >
              Select Address
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SelectInvoiceCustomer;
