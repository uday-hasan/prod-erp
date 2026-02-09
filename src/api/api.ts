export const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// Auth API's
export const ME_API = `${BASE_URL}/profile/me`;
export const LOGIN_API = `${BASE_URL}/auth/login`;
export const LOGOUT_API = `${BASE_URL}/profile/logout`;
export const PROFILE_UPDATE_API = `${BASE_URL}/profile/update`;
export const PASSWORD_UPDATE_API = `${BASE_URL}/profile/change-password`;
export const PASSWORD_FORGOT_API = `${BASE_URL}/auth/forget-password`;
export const PASSWORD_RESET_API = `${BASE_URL}/auth/reset-password`;

// Role & Permission API's
export const ROLE_LIST_API = `${BASE_URL}/roles`;
export const PERMISSION_LIST_API = `${BASE_URL}/permissions`;
export const CREATE_ROLE_API = `${BASE_URL}/roles`;

// Human Resource
// Staff's API's
export const STAFF_LIST_API = `${BASE_URL}/users`;
export const SALES_PERSON_API = `${BASE_URL}/users/get/sales-persons`;
export const DEPARTMENT_API = `${BASE_URL}/departments`;

// Salary API's
export const SALARY_API = `${BASE_URL}/salaries`;
export const SALARY_INFO_API = `${BASE_URL}/salaries/transactions`;

// Inventory category API's
export const CATEGORY_API = `${BASE_URL}/categories`;
export const COLOR_API = `${BASE_URL}/colors`;
export const BRAND_API = `${BASE_URL}/brands`;
export const SUPPLIERS_API = `${BASE_URL}/suppliers`;
export const PRODUCTS_API = `${BASE_URL}/products`;
export const STOCKS_API = `${BASE_URL}/stocks`;

// Settings
export const MEASUREMENT_UNITS_API = `${BASE_URL}/measurement-units`;
export const METAS_API = `${BASE_URL}/metas`;
export const DISCOUNT_TYPES_API = `${BASE_URL}/discount-types`;

// Contacts API
export const CUSTOMERS_API = `${BASE_URL}/customers`;
export const CUSTOMER_ADDRESS = `${BASE_URL}/customer-addresses`;

// Make Products API
export const RAW_MATERIALS_API = `${BASE_URL}/raw-materials`;
export const TYPED_RAW_MATERIALS_API = `${BASE_URL}/raw-materials/type/wise`;
export const MATERIAL_STOCKS_API = `${BASE_URL}/material-stocks`;
export const SINGLE_MATERIAL_STOCKS_API = `${BASE_URL}/material-stocks/material/wise`;
export const PRODUCT_MANUFACTURE_API = `${BASE_URL}/product-manufactures`;

// CMS API's
export const BLOG_CATEGORY_API = `${BASE_URL}/blog-categories`;
export const BLOG_TAGS_API = `${BASE_URL}/blog-tags`;
export const BLOGS_API = `${BASE_URL}/blogs`;
export const FAQS_API = `${BASE_URL}/faqs`;
export const GALLERY_API = `${BASE_URL}/galleries`;
export const CLIENT_API = `${BASE_URL}/company-clients`;
export const MEMBER_API = `${BASE_URL}/company-teams`;
export const TESTIMONIAL_API = `${BASE_URL}/testimonials`;
export const CATEGORY_FEATURE_API = `${BASE_URL}/category-features`;

// Invoice API
export const ORDER_API = `${BASE_URL}/orders`;
export const INVOICE_LOGS_API = `${BASE_URL}/invoice-logs`;

// Transection API
export const TRANSACTIONS_API = `${BASE_URL}/transactions`;

// Report
export const SALES_REPORT_API = `${BASE_URL}/report/sale`;
export const PROFIT_LOSS_API = `${BASE_URL}/report/profit-loss/`;
export const EXPENSE_REPORT_API = `${BASE_URL}/report/expanse`;
export const EMPLOYEE_EXPENSE_REPORT_API = `${BASE_URL}/report/employee-expense`;
export const PRODUCT_EXPENSE_REPORT_API = `${BASE_URL}/report/product-expense`;
export const SUPPLIER_PRODUCT_EXPENSE_API = `${BASE_URL}/report/supplier-product-expense`;

// Notifications
export const NOTIFICATIONS_API = `${BASE_URL}/notifications`;
export const NOTIFICATION_MARK_READ_API = `${BASE_URL}/notifications/mark-as-read`;

// Expenses
export const COMPANY_EXPENSES_API = `${BASE_URL}/company-expenses`;
export const EXPENSE_TYPES_API = `${BASE_URL}/expense-types`;
export const INVESTMENT_TYPES_API = `${BASE_URL}/investment-types`;
export const INVESTMENTS_API = `${BASE_URL}/investments`;

// Draft Orders
export const DRAFT_ORDER_API = `${BASE_URL}/draft-orders`;

// Sales Target
export const SALES_TARGET_API = `${BASE_URL}/sale-targets`;
export const DASHBOARD_SALES_API = `${BASE_URL}/report/today`;

// TA-DA (Travel Allowance - Daily Allowance)
export const TADA_API = `${BASE_URL}/tada`;

// Group by Notifications
export const GROUPED_NOTIFICATIONS_API = `${BASE_URL}/notifications/all/groupby/type`;
