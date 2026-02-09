"use client";
import { CUSTOMERS_API, DISCOUNT_TYPES_API } from "@/api/api";
import { RootState } from "@/redux/rootReducer";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
// Define enum for discount types
export enum DiscountType {
  ORDER_PERCENT = "order_percent",
  ORDER_FLAT = "order_flat",
  PRODUCT_PERCENT = "product_percent",
  PRODUCT_FLAT = "product_flat",
}

// Define the discount interface
export interface Discount {
  id: number;
  title: string;
  discount_amount: string; // keeping as string since API returns string
  type: DiscountType;
  created_at: string; // ISO datetime string
  updated_at: string; // ISO datetime string
}

// Define the API response interface
export interface DiscountResponse {
  success: boolean;
  data: Discount[];
}

const useDiscountType = () => {
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [loading, setLoading] = useState(false);
  const { token } = useSelector((state: RootState) => state.user);
  const [error, setError] = useState<string | null>(null);

  // Actual API call using fetch
  const fetchDiscountTypes = async (): Promise<DiscountResponse> => {
    const response = await fetch(DISCOUNT_TYPES_API, {
      method: "GET",
      headers: {
        "content-type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: DiscountResponse = await response.json();
    return data;
  };

  const loadDiscountTypes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchDiscountTypes();
      if (response.success) {
        setDiscounts(response.data || []);
      } else {
        setError("Failed to fetch discount types");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred while fetching discount types"
      );
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDiscountTypes();
  }, [token]);
  return {
    discounts,
    setDiscounts,
    loading,
    error,
  };
};

export default useDiscountType;
