import { supabase } from './supabase';
import { Car, Customer, Staff, Sale, Maintenance, CreateCarData, CreateCustomerData, CreateStaffData, CreateSaleData, DashboardStats } from './types';

// Cars CRUD operations
export const carService = {
  // Get all cars
  async getAllCars(): Promise<Car[]> {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get car by ID
  async getCarById(id: string): Promise<Car | null> {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Get cars by status
  async getCarsByStatus(status: string): Promise<Car[]> {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Search cars
  async searchCars(query: string): Promise<Car[]> {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .or(`make.ilike.%${query}%,model.ilike.%${query}%,vin.ilike.%${query}%`)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Create new car
  async createCar(carData: CreateCarData): Promise<Car> {
    const { data, error } = await supabase
      .from('cars')
      .insert([carData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update car
  async updateCar(id: string, carData: Partial<CreateCarData>): Promise<Car> {
    const { data, error } = await supabase
      .from('cars')
      .update(carData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete car
  async deleteCar(id: string): Promise<void> {
    const { error } = await supabase
      .from('cars')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};

// Customers CRUD operations
export const customerService = {
  // Get all customers
  async getAllCustomers(): Promise<Customer[]> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get customer by ID
  async getCustomerById(id: string): Promise<Customer | null> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Search customers
  async searchCustomers(query: string): Promise<Customer[]> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%,email.ilike.%${query}%`)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Create new customer
  async createCustomer(customerData: CreateCustomerData): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .insert([customerData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update customer
  async updateCustomer(id: string, customerData: Partial<CreateCustomerData>): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .update(customerData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete customer
  async deleteCustomer(id: string): Promise<void> {
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};

// Staff CRUD operations
export const staffService = {
  // Get all staff
  async getAllStaff(): Promise<Staff[]> {
    const { data, error } = await supabase
      .from('staff')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get staff by ID
  async getStaffById(id: string): Promise<Staff | null> {
    const { data, error } = await supabase
      .from('staff')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Get active staff
  async getActiveStaff(): Promise<Staff[]> {
    const { data, error } = await supabase
      .from('staff')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Create new staff
  async createStaff(staffData: CreateStaffData): Promise<Staff> {
    const { data, error } = await supabase
      .from('staff')
      .insert([staffData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update staff
  async updateStaff(id: string, staffData: Partial<CreateStaffData>): Promise<Staff> {
    const { data, error } = await supabase
      .from('staff')
      .update(staffData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete staff
  async deleteStaff(id: string): Promise<void> {
    const { error } = await supabase
      .from('staff')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};

// Sales CRUD operations
export const saleService = {
  // Get all sales with joined data
  async getAllSales(): Promise<Sale[]> {
    const { data, error } = await supabase
      .from('sales')
      .select(`
        *,
        car:cars(*),
        customer:customers(*),
        staff:staff(*)
      `)
      .order('sale_date', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get sale by ID
  async getSaleById(id: string): Promise<Sale | null> {
    const { data, error } = await supabase
      .from('sales')
      .select(`
        *,
        car:cars(*),
        customer:customers(*),
        staff:staff(*)
      `)
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Get sales by date range
  async getSalesByDateRange(startDate: string, endDate: string): Promise<Sale[]> {
    const { data, error } = await supabase
      .from('sales')
      .select(`
        *,
        car:cars(*),
        customer:customers(*),
        staff:staff(*)
      `)
      .gte('sale_date', startDate)
      .lte('sale_date', endDate)
      .order('sale_date', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Create new sale
  async createSale(saleData: CreateSaleData): Promise<Sale> {
    const { data, error } = await supabase
      .from('sales')
      .insert([saleData])
      .select(`
        *,
        car:cars(*),
        customer:customers(*),
        staff:staff(*)
      `)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update sale
  async updateSale(id: string, saleData: Partial<CreateSaleData>): Promise<Sale> {
    const { data, error } = await supabase
      .from('sales')
      .update(saleData)
      .eq('id', id)
      .select(`
        *,
        car:cars(*),
        customer:customers(*),
        staff:staff(*)
      `)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete sale
  async deleteSale(id: string): Promise<void> {
    const { error } = await supabase
      .from('sales')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};

// Dashboard stats
export const dashboardService = {
  async getDashboardStats(): Promise<DashboardStats> {
    // Get total cars
    const { count: totalCars } = await supabase
      .from('cars')
      .select('*', { count: 'exact', head: true });

    // Get available cars
    const { count: availableCars } = await supabase
      .from('cars')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'available');

    // Get sold cars
    const { count: soldCars } = await supabase
      .from('cars')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'sold');

    // Get total sales amount
    const { data: salesData } = await supabase
      .from('sales')
      .select('sale_price');

    const totalSales = salesData?.reduce((sum, sale) => sum + sale.sale_price, 0) || 0;

    // Get monthly sales (current month)
    const currentMonth = new Date().toISOString().slice(0, 7);
    const { data: monthlySalesData } = await supabase
      .from('sales')
      .select('sale_price')
      .gte('sale_date', `${currentMonth}-01`)
      .lt('sale_date', `${currentMonth}-32`);

    const monthlySales = monthlySalesData?.reduce((sum, sale) => sum + sale.sale_price, 0) || 0;

    // Get total customers
    const { count: totalCustomers } = await supabase
      .from('customers')
      .select('*', { count: 'exact', head: true });

    // Get total staff
    const { count: totalStaff } = await supabase
      .from('staff')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    // Get recent sales
    const { data: recentSales } = await supabase
      .from('sales')
      .select(`
        *,
        car:cars(*),
        customer:customers(*),
        staff:staff(*)
      `)
      .order('sale_date', { ascending: false })
      .limit(5);

    // Get top selling cars
    const { data: topSellingCars } = await supabase
      .from('sales')
      .select(`
        car_id,
        sale_price,
        car:cars(*)
      `);

    // Process top selling cars data
    const carSalesMap = new Map();
    topSellingCars?.forEach(sale => {
      if (sale.car) {
        const carId = sale.car_id;
        if (!carSalesMap.has(carId)) {
          carSalesMap.set(carId, {
            car: sale.car,
            sales_count: 0,
            total_revenue: 0
          });
        }
        const carData = carSalesMap.get(carId);
        carData.sales_count += 1;
        carData.total_revenue += sale.sale_price;
      }
    });

    const topSellingCarsArray = Array.from(carSalesMap.values())
      .sort((a, b) => b.sales_count - a.sales_count)
      .slice(0, 5);

    return {
      totalCars: totalCars || 0,
      availableCars: availableCars || 0,
      soldCars: soldCars || 0,
      totalSales,
      monthlySales,
      totalCustomers: totalCustomers || 0,
      totalStaff: totalStaff || 0,
      recentSales: recentSales || [],
      topSellingCars: topSellingCarsArray
    };
  }
};

