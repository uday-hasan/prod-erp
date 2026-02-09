// Type definitions for Supplier Statement API response

export interface SupplierStatementTransaction {
  id: number;
  supplier: {
    id: number;
    name: string;
    phone: string;
    company_name: string;
  };
  stock: {
    id: number;
    raw_material: string;
    imported_quantity: number;
  };
  date: string;
  amount: string;
  type: string;
  cr: number;
  dr: number;
  outstanding: number;
  opening_outstanding: number;
  action_by: {
    id: number;
    name: string;
    username: string;
    phone: string;
    email: string;
  };
  remarks: string;
  created_at: string;
}

export interface SupplierStatementData {
  opening_outstanding: number;
  total_cr: number;
  total_dr: number;
  final_outstanding: number;
  supplier: {
    id: number;
    name: string;
    email: string | null;
    phone: string;
    company_name: string;
    address: string | null;
    type: string;
    image: string | null;
    created_by: number;
    created_at: string;
    updated_at: string;
  };
}

export interface SupplierStatementResponse {
  success: boolean;
  statement: SupplierStatementData;
  full: SupplierStatementTransaction[];
  paginated: {
    data: SupplierStatementTransaction[];
    meta: {
      current_page: number;
      per_page: number;
      total: number;
      last_page: number;
    };
    links: {
      first: string;
      last: string;
      prev: string | null;
      next: string | null;
    };
  };
}
