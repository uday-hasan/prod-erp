import { Department } from "@/hooks/human-resource/useDepartment";

export interface PermissionRole {
  name: string;
  permissions: string[];
}

export interface SaleTarget{
  
	
		id: number,
		sales_person_id: number,
		sales_person_name: string,
		sales_person_username: string,
		sales_person_email: string,
		sales_person_phone: string,
		target_date: string,
		target_order: number,
		target_amount: string,
		target_quantity: number,
		total_achieved: string,
		total_achieved_percent: string,
		target_type: "quantity",
		status: "pending",
		target_source: "auto",
		target_success_commission: string | null,
		remarks: string | null,
		product_grade: "multigrade" | "monograde",
		commission_type: "fixed" | "percent",
		commission_value: string,
		created_at: string,
		updated_at: string,
    tada_limit: number

	}



export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  status: "active" | "inactive" | string;
  phone: string | null;
  profile_picture: string | File;
  nid: string | null;
  thana: string | null;
  district: string | null;
  division: string | null;
  country: string | null;
  city: string | null;
  street_address: string | null;
  post_code: string | null;
  designation: string | null;
  dob: string | null;
  gender: "male" | "female" | "other" | null;
  website: string | null;
  created_at: string;
  roles: PermissionRole[];
  departments: Department[];
  user_type: "sales" | "staff" | "admin";
  sale_targets: SaleTarget[];
  salary_amount?: string | number | null;
  tada: {
    tada_limit: number;
    tada_current_month: any;
  };
}
