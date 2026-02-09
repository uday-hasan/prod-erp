interface PermissionRole {
  name: string;
  permissions: string[];
}

interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  status: "active" | "inactive" | string; // extend if you have more statuses
  phone: string | null;
  profile_picture: string | null;
  nid: string | null;
  thana: string | null;
  district: string | null;
  division: string | null;
  country: string | null;
  city: string | null;
  street_address: string | null;
  post_code: string | null;
  designation: string | null;
  dob: string | null; // could be Date if backend returns ISO
  gender: "male" | "female" | "other" | null;
  website: string | null;
  created_at: string; // ISO date string
  roles: PermissionRole[];
}
