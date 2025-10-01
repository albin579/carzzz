# Supabase Setup Guide for Car Management System

This guide will help you set up your car management system with Supabase database integration.

## Prerequisites

1. A Supabase account (sign up at [supabase.com](https://supabase.com))
2. Node.js and npm/pnpm installed
3. Your car management project

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: `car-management-system`
   - **Database Password**: Choose a strong password
   - **Region**: Choose the closest region to your users
5. Click "Create new project"
6. Wait for the project to be created (this may take a few minutes)

## Step 2: Get Your Project Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **anon public** key (starts with `eyJ...`)

## Step 3: Set Up Environment Variables

1. In your project root, create a `.env.local` file:
   ```bash
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

2. Replace the values with your actual Supabase credentials

## Step 4: Set Up the Database Schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase-schema.sql` from this project
3. Paste it into the SQL editor
4. Click **Run** to execute the schema creation
5. This will create all necessary tables and sample data

## Step 5: Install Dependencies

Make sure you have all required dependencies installed:

```bash
npm install
# or
pnpm install
```

## Step 6: Run the Development Server

```bash
npm run dev
# or
pnpm dev
```

## Step 7: Test the Integration

1. Open your browser to `http://localhost:3000`
2. Navigate to the Cars page
3. You should see the sample cars loaded from Supabase
4. Try searching for cars
5. Test the delete functionality

## Database Schema Overview

The system includes the following tables:

### Cars Table
- **id**: Unique identifier (UUID)
- **vin**: Vehicle Identification Number (unique)
- **make**: Car manufacturer
- **model**: Car model
- **year**: Manufacturing year
- **color**: Car color
- **price**: Selling price
- **status**: available, sold, pending, maintenance
- **mileage**: Current mileage
- **fuel_type**: Type of fuel
- **transmission**: Transmission type
- **engine_size**: Engine displacement
- **features**: Array of car features
- **description**: Additional description
- **images**: Array of image URLs
- **created_at**: Record creation timestamp
- **updated_at**: Record update timestamp

### Customers Table
- **id**: Unique identifier (UUID)
- **first_name**: Customer's first name
- **last_name**: Customer's last name
- **email**: Email address (unique)
- **phone**: Phone number
- **address**: Street address
- **city**: City
- **state**: State/Province
- **zip_code**: Postal code
- **date_of_birth**: Date of birth
- **license_number**: Driver's license number
- **credit_score**: Credit score
- **notes**: Additional notes
- **created_at**: Record creation timestamp
- **updated_at**: Record update timestamp

### Staff Table
- **id**: Unique identifier (UUID)
- **first_name**: Staff member's first name
- **last_name**: Staff member's last name
- **email**: Email address (unique)
- **phone**: Phone number
- **position**: Job position
- **department**: Department
- **hire_date**: Date of hire
- **salary**: Annual salary
- **commission_rate**: Commission percentage
- **is_active**: Employment status
- **address**: Home address
- **emergency_contact_name**: Emergency contact name
- **emergency_contact_phone**: Emergency contact phone
- **created_at**: Record creation timestamp
- **updated_at**: Record update timestamp

### Sales Table
- **id**: Unique identifier (UUID)
- **car_id**: Reference to cars table
- **customer_id**: Reference to customers table
- **staff_id**: Reference to staff table
- **sale_price**: Final sale price
- **down_payment**: Down payment amount
- **financing_amount**: Amount financed
- **interest_rate**: Interest rate percentage
- **loan_term_months**: Loan term in months
- **sale_date**: Date of sale
- **status**: pending, completed, cancelled, refunded
- **payment_method**: Payment method used
- **notes**: Additional notes
- **created_at**: Record creation timestamp
- **updated_at**: Record update timestamp

### Maintenance Table
- **id**: Unique identifier (UUID)
- **car_id**: Reference to cars table
- **maintenance_type**: Type of maintenance
- **description**: Maintenance description
- **cost**: Maintenance cost
- **mileage_at_service**: Mileage when service was performed
- **service_date**: Date of service
- **next_service_due**: Next service due date
- **service_provider**: Service provider name
- **warranty_expires**: Warranty expiration date
- **created_at**: Record creation timestamp
- **updated_at**: Record update timestamp

## Features Included

✅ **Cars Management**
- View all cars with real-time data from Supabase
- Search cars by make, model, or VIN
- Delete cars with confirmation
- Status badges (Available, Sold, Pending, Maintenance)
- Responsive card layout

✅ **Database Integration**
- TypeScript types for all entities
- CRUD operations for all tables
- Error handling and loading states
- Real-time data updates

✅ **Sample Data**
- Pre-populated with sample cars, customers, and staff
- Ready to test immediately

## Next Steps

1. **Add Car Creation Form**: Implement a form to add new cars
2. **Add Edit Functionality**: Allow editing existing car records
3. **Implement Other Modules**: Add similar functionality for customers, staff, and sales
4. **Add Authentication**: Implement user authentication with Supabase Auth
5. **Add Real-time Updates**: Use Supabase subscriptions for real-time updates
6. **Add File Upload**: Implement image upload for cars
7. **Add Reporting**: Create dashboard with charts and analytics

## Troubleshooting

### Common Issues

1. **"Missing environment variables" error**
   - Make sure your `.env.local` file exists and has the correct values
   - Restart your development server after adding environment variables

2. **Database connection errors**
   - Verify your Supabase URL and API key are correct
   - Check that your Supabase project is active

3. **Schema errors**
   - Make sure you ran the SQL schema in the Supabase SQL editor
   - Check that all tables were created successfully

4. **TypeScript errors**
   - Run `npm run build` to check for type errors
   - Make sure all imports are correct

### Getting Help

- Check the [Supabase Documentation](https://supabase.com/docs)
- Visit the [Supabase Community](https://github.com/supabase/supabase/discussions)
- Check the [Next.js Documentation](https://nextjs.org/docs)

## Security Notes

- Never commit your `.env.local` file to version control
- Use Row Level Security (RLS) policies in production
- Implement proper authentication and authorization
- Regularly update your dependencies

