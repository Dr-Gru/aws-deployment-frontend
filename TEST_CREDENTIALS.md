# Urembo Hub - Test Credentials

## Authentication Setup Complete ✅

The authentication system has been configured with the following features:
- ✅ Email confirmation disabled for faster testing
- ✅ Automatic role-based redirects after login
- ✅ Proper profile creation for manually added users
- ✅ Role-specific dashboard routing

## Test User Credentials

Use these credentials to test different user roles:

### Admin Users
- **Email:** `admin@urembo.com`
- **Password:** `password123`
- **Redirects to:** `/admin` (Admin Dashboard)

- **Email:** `admin@urembohub.com`
- **Password:** `password123`
- **Redirects to:** `/admin` (Admin Dashboard)

### Vendor Users
- **Email:** `vendor@urembo.com`
- **Password:** `password123`
- **Redirects to:** `/vendor` (Vendor Dashboard)

- **Email:** `vendor@urembohub.com`
- **Password:** `password123`
- **Redirects to:** `/vendor` (Vendor Dashboard)

### Retailer Users
- **Email:** `retailer@urembohub.com`
- **Password:** `password123`
- **Redirects to:** `/retailer` (Retailer Dashboard)

## How to Add New Users Manually

When creating users manually in Supabase Auth:

1. Go to Supabase Dashboard → Authentication → Users
2. Click "Add User"
3. Enter email and password
4. In the "User Metadata" section, add:
   ```json
   {
     "role": "admin",
     "full_name": "User Name"
   }
   ```
5. The trigger will automatically create the profile with the correct role

## Authentication Flow

1. **Login** → User enters credentials
2. **Profile Fetch** → System gets user role from profiles table
3. **Auto-Redirect** → User is redirected to role-specific dashboard:
   - `admin` → `/admin`
   - `vendor` → `/vendor`
   - `retailer` → `/retailer`
   - `manufacturer` → `/manufacturer`
   - `client` → `/client`
4. **Protected Routes** → All role-specific routes are protected and require authentication

## Logout

Users can logout from any page and will be redirected to `/auth` with all session data cleared.

## Troubleshooting

- If a user has no role assigned, they'll see a loading screen with instructions to contact support
- If authentication fails, appropriate error messages are displayed
- All routes are protected and will redirect unauthenticated users to the login page