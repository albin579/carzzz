# Integration Setup Guide

This guide explains how to connect the register-page and car-management projects.

**🆕 UPDATED**: This integration now uses the latest authentication system! See `NEW_INTEGRATION_SETUP.md` for the most current setup instructions.

**Key Features:**
- ✅ Secure user authentication
- ✅ Automatic redirect from registration
- ✅ Personalized dashboard experience
- ✅ User data management
- ✅ Seamless logout functionality

## Setup Instructions

### 1. Port Configuration

**Register Page (Default: Port 3000)**
```bash
cd register-page
npm run dev
# Runs on http://localhost:3000
```

**Car Management (Default: Port 3000 - needs to be changed)**
```bash
cd car-management
# Change port to avoid conflict
npm run dev -- -p 3001
# Runs on http://localhost:3001
```

### 2. Update Port in Code

In `register-page/components/register-form.tsx`, line 41:
```typescript
window.location.href = 'http://localhost:3001' // Car management port
```

In `car-management/components/dashboard-layout.tsx`, line 49:
```typescript
window.location.href = 'http://localhost:3000/register' // Register page port
```

### 3. How It Works

1. **Registration Flow:**
   - User fills out registration form in register-page
   - Upon successful registration, user data is stored in localStorage
   - User is redirected to car-management system

2. **Authentication Check:**
   - Car management system checks localStorage for user data
   - If authenticated, user sees dashboard with their name
   - If not authenticated, user is redirected to registration page

3. **User Data Storage:**
   ```typescript
   {
     fullName: "John Doe",
     email: "john@example.com",
     isAuthenticated: true,
     timestamp: "2025-01-27T..."
   }
   ```

### 4. Testing the Integration

1. Start both applications:
   ```bash
   # Terminal 1
   cd register-page
   npm run dev

   # Terminal 2  
   cd car-management
   npm run dev -- -p 3001
   ```

2. Navigate to `http://localhost:3000/register`
3. Fill out the registration form
4. After submission, you should be redirected to `http://localhost:3001`
5. You should see your name in the dashboard header
6. Click the logout button to return to registration

### 5. Features Added

- ✅ User authentication state management
- ✅ Automatic redirect after registration
- ✅ User information display in car management
- ✅ Logout functionality
- ✅ Access control (redirects if not authenticated)
- ✅ Loading states during authentication check

### 6. Security Notes

This is a basic implementation using localStorage. For production:
- Use proper JWT tokens
- Implement server-side authentication
- Add password hashing
- Use secure HTTP-only cookies
- Add CSRF protection

## Troubleshooting

**Port Conflicts:**
- Make sure register-page runs on port 3000
- Make sure car-management runs on port 3001
- Update URLs in code if using different ports

**Redirect Issues:**
- Check browser console for errors
- Verify localStorage has user data
- Ensure both applications are running
