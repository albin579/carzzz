// Database types for Car Management System

export interface Car {
  id: string;
  vin: string;
  make: string;
  model: string;
  year: number;
  color: string;
  price: number;
  status: 'available' | 'sold' | 'pending' | 'maintenance';
  mileage: number;
  fuel_type: string;
  transmission: string;
  engine_size?: string;
  features?: string[];
  description?: string;
  images?: string[];
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  date_of_birth?: string;
  license_number?: string;
  credit_score?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Staff {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  position: string;
  department?: string;
  hire_date: string;
  salary?: number;
  commission_rate?: number;
  is_active: boolean;
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: string;
  car_id: string;
  customer_id: string;
  staff_id: string;
  sale_price: number;
  down_payment: number;
  financing_amount: number;
  interest_rate: number;
  loan_term_months: number;
  sale_date: string;
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  payment_method: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  car?: Car;
  customer?: Customer;
  staff?: Staff;
}

export interface Maintenance {
  id: string;
  car_id: string;
  maintenance_type: string;
  description?: string;
  cost: number;
  mileage_at_service?: number;
  service_date: string;
  next_service_due?: string;
  service_provider?: string;
  warranty_expires?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  car?: Car;
}

// Form types for creating/updating records
export interface CreateCarData {
  vin: string;
  make: string;
  model: string;
  year: number;
  color: string;
  price: number;
  status?: 'available' | 'sold' | 'pending' | 'maintenance';
  mileage?: number;
  fuel_type?: string;
  transmission?: string;
  engine_size?: string;
  features?: string[];
  description?: string;
  images?: string[];
}

export interface CreateCustomerData {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  date_of_birth?: string;
  license_number?: string;
  credit_score?: number;
  notes?: string;
}

export interface CreateStaffData {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  position: string;
  department?: string;
  hire_date: string;
  salary?: number;
  commission_rate?: number;
  is_active?: boolean;
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
}

export interface CreateSaleData {
  car_id: string;
  customer_id: string;
  staff_id: string;
  sale_price: number;
  down_payment?: number;
  financing_amount?: number;
  interest_rate?: number;
  loan_term_months?: number;
  sale_date: string;
  status?: 'pending' | 'completed' | 'cancelled' | 'refunded';
  payment_method?: string;
  notes?: string;
}

// Dashboard stats types
export interface DashboardStats {
  totalCars: number;
  availableCars: number;
  soldCars: number;
  totalSales: number;
  monthlySales: number;
  totalCustomers: number;
  totalStaff: number;
  recentSales: Sale[];
  topSellingCars: Array<{
    car: Car;
    sales_count: number;
    total_revenue: number;
  }>;
}

