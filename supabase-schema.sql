-- Car Management System Database Schema
-- Run this in your Supabase SQL editor

-- Create Cars table
CREATE TABLE IF NOT EXISTS cars (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    vin VARCHAR(17) UNIQUE NOT NULL,
    make VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    year INTEGER NOT NULL,
    color VARCHAR(30) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'sold', 'pending', 'maintenance')),
    mileage INTEGER DEFAULT 0,
    fuel_type VARCHAR(20) DEFAULT 'gasoline',
    transmission VARCHAR(20) DEFAULT 'automatic',
    engine_size VARCHAR(20),
    features TEXT[],
    description TEXT,
    images TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Users table
CREATE TABLE public.users (
    id uuid NOT NULL,
    full_name text NULL,
    created_at timestamptz NULL DEFAULT now(),
    updated_at timestamptz NULL DEFAULT now(),
    CONSTRAINT users_pkey PRIMARY KEY (id),
    CONSTRAINT users_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Create Customers table
CREATE TABLE IF NOT EXISTS customers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    zip_code VARCHAR(10),
    date_of_birth DATE,
    license_number VARCHAR(20),
    credit_score INTEGER,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Staff table
CREATE TABLE IF NOT EXISTS staff (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    position VARCHAR(50) NOT NULL,
    department VARCHAR(50),
    hire_date DATE NOT NULL,
    salary DECIMAL(10,2),
    commission_rate DECIMAL(5,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    address TEXT,
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Sales table
CREATE TABLE IF NOT EXISTS sales (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    car_id UUID REFERENCES cars(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    staff_id UUID REFERENCES staff(id) ON DELETE CASCADE,
    sale_price DECIMAL(10,2) NOT NULL,
    down_payment DECIMAL(10,2) DEFAULT 0,
    financing_amount DECIMAL(10,2) DEFAULT 0,
    interest_rate DECIMAL(5,2) DEFAULT 0,
    loan_term_months INTEGER DEFAULT 0,
    sale_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'cancelled', 'refunded')),
    payment_method VARCHAR(20) DEFAULT 'cash',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Maintenance table
CREATE TABLE IF NOT EXISTS maintenance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    car_id UUID REFERENCES cars(id) ON DELETE CASCADE,
    maintenance_type VARCHAR(50) NOT NULL,
    description TEXT,
    cost DECIMAL(10,2) NOT NULL,
    mileage_at_service INTEGER,
    service_date DATE NOT NULL,
    next_service_due DATE,
    service_provider VARCHAR(100),
    warranty_expires DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cars_vin ON cars(vin);
CREATE INDEX IF NOT EXISTS idx_cars_status ON cars(status);
CREATE INDEX IF NOT EXISTS idx_cars_make_model ON cars(make, model);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_sales_car_id ON sales(car_id);
CREATE INDEX IF NOT EXISTS idx_sales_customer_id ON sales(customer_id);
CREATE INDEX IF NOT EXISTS idx_sales_staff_id ON sales(staff_id);
CREATE INDEX IF NOT EXISTS idx_sales_sale_date ON sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_maintenance_car_id ON maintenance(car_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_cars_updated_at BEFORE UPDATE ON cars
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON staff
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sales_updated_at BEFORE UPDATE ON sales
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maintenance_updated_at BEFORE UPDATE ON maintenance
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data
INSERT INTO cars (vin, make, model, year, color, price, status, mileage, fuel_type, transmission) VALUES
('1HGBH41JXMN109186', 'Honda', 'Accord', 2023, 'Silver', 28500.00, 'available', 15000, 'gasoline', 'automatic'),
('2T1BURHE0JC123456', 'Toyota', 'Camry', 2022, 'White', 26800.00, 'available', 22000, 'hybrid', 'automatic'),
('WBAJB1C50EK654321', 'BMW', '3 Series', 2023, 'Black', 42900.00, 'sold', 8000, 'gasoline', 'automatic'),
('1FTFW1ET5DFC78901', 'Ford', 'F-150', 2023, 'Blue', 38200.00, 'pending', 12000, 'gasoline', 'automatic'),
('JM1BK32F781234567', 'Mazda', 'CX-5', 2022, 'Red', 31500.00, 'available', 18000, 'gasoline', 'automatic'),
('5NPE34AF4JH987654', 'Hyundai', 'Elantra', 2023, 'Gray', 24300.00, 'available', 10000, 'gasoline', 'automatic');

INSERT INTO customers (first_name, last_name, email, phone, city, state) VALUES
('John', 'Doe', 'john.doe@email.com', '555-0123', 'New York', 'NY'),
('Jane', 'Smith', 'jane.smith@email.com', '555-0456', 'Los Angeles', 'CA'),
('Mike', 'Johnson', 'mike.johnson@email.com', '555-0789', 'Chicago', 'IL'),
('Sarah', 'Williams', 'sarah.williams@email.com', '555-0321', 'Houston', 'TX');

INSERT INTO staff (first_name, last_name, email, phone, position, department, hire_date, salary) VALUES
('Robert', 'Brown', 'robert.brown@carmanager.com', '555-1001', 'Sales Manager', 'Sales', '2022-01-15', 65000.00),
('Lisa', 'Davis', 'lisa.davis@carmanager.com', '555-1002', 'Sales Representative', 'Sales', '2022-03-20', 45000.00),
('David', 'Wilson', 'david.wilson@carmanager.com', '555-1003', 'Mechanic', 'Service', '2021-11-10', 55000.00),
('Emily', 'Taylor', 'emily.taylor@carmanager.com', '555-1004', 'Finance Manager', 'Finance', '2022-02-01', 70000.00);

-- Enable Row Level Security (RLS)
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for public access (for development)
-- Note: In production, you should implement proper authentication
CREATE POLICY "Enable read access for all users" ON cars FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON cars FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON cars FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all users" ON cars FOR DELETE USING (true);

CREATE POLICY "Enable read access for all users" ON customers FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON customers FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all users" ON customers FOR DELETE USING (true);

CREATE POLICY "Enable read access for all users" ON staff FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON staff FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON staff FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all users" ON staff FOR DELETE USING (true);

CREATE POLICY "Enable read access for all users" ON sales FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON sales FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON sales FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all users" ON sales FOR DELETE USING (true);

CREATE POLICY "Enable read access for all users" ON maintenance FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON maintenance FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON maintenance FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all users" ON maintenance FOR DELETE USING (true);

CREATE POLICY "Enable read access for authenticated users" ON public.users FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Enable insert for authenticated users" ON public.users FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Enable update for authenticated users" ON public.users FOR UPDATE TO authenticated USING (auth.uid() = id);
