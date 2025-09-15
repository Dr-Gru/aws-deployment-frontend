# Dashboard Service Migration

This document explains the migration from Supabase direct calls to the new `dashboardService` that uses the urembo-hub-api endpoints.

## Overview

The `dashboardService` replaces direct Supabase database calls with HTTP API calls to the urembo-hub-api backend. This provides better separation of concerns, centralized business logic, and improved security.

## Files Changed

### New Files
- `src/services/dashboardService.ts` - Main service file containing all dashboard-related API calls

### Updated Files
- `src/hooks/useAdminStats.tsx` - Now uses `dashboardService.getAdminStats()`
- `src/hooks/useDashboardStats.tsx` - Now uses `dashboardService.getDashboardStats()`
- `src/hooks/useVendorDashboard.tsx` - Now uses vendor-specific dashboard methods
- `src/hooks/useOrders.tsx` - Now uses `dashboardService` for order operations
- `src/services/index.ts` - Exports the new dashboard service

## API Endpoints Mapping

### Admin Dashboard
| Supabase Query | API Endpoint | Method |
|----------------|--------------|---------|
| `profiles.select('role, onboarding_status')` | `/users?limit=1000` | GET |
| `orders.select('total_amount, created_at')` | `/orders?limit=1000` | GET |
| `products.select('id')` | `/products?limit=1000` | GET |
| `services.select('id')` | `/services?limit=1000` | GET |

### General Dashboard Stats
| User Role | API Endpoint | Method |
|-----------|--------------|---------|
| Retailer | `/products/my/products?limit=1000` | GET |
| Manufacturer | `/products?manufacturerId={userId}&limit=1000` | GET |
| Vendor | `/appointments?vendorId={userId}&limit=1000` | GET |

### Vendor Dashboard
| Supabase Query | API Endpoint | Method |
|----------------|--------------|---------|
| `services.eq('vendor_id', userId)` | `/services/my/services?limit=1000` | GET |
| `appointments.eq('vendor_id', userId)` | `/appointments?vendorId={userId}&limit=20` | GET |
| `vendor_transactions.eq('vendor_id', userId)` | `/vendor-transactions?vendorId={userId}&limit=1000` | GET |
| `appointments.update({ status })` | `/appointments/{id}/status` | PATCH |

### Orders
| Supabase Query | API Endpoint | Method |
|----------------|--------------|---------|
| `orders.select('*').or('user_id.eq.{id},user_id.is.null')` | `/orders/user/{userId}?limit=1000` | GET |
| `orders.eq('id', orderId).single()` | `/orders/{orderId}` | GET |
| `orders.update({ status, notes })` | `/orders/{orderId}` | PATCH |

## Service Methods

### Admin Stats
```typescript
const response = await dashboardService.getAdminStats();
// Returns: AdminStats interface with all admin dashboard metrics
```

### Dashboard Stats (Role-based)
```typescript
const response = await dashboardService.getDashboardStats(userId, userRole);
// Returns: DashboardStats interface with role-specific metrics
```

### Vendor Operations
```typescript
// Get vendor services
const services = await dashboardService.getVendorServices(vendorId);

// Get vendor bookings
const bookings = await dashboardService.getVendorBookings(vendorId);

// Get vendor transactions
const transactions = await dashboardService.getVendorTransactions(vendorId);

// Update booking status
const success = await dashboardService.updateBookingStatus(bookingId, 'confirmed');
```

### Order Operations
```typescript
// Get orders (with optional user filter)
const orders = await dashboardService.getOrders(userId);

// Get specific order
const order = await dashboardService.getOrderById(orderId);

// Update order status
const success = await dashboardService.updateOrderStatus(orderId, 'delivered', 'Order completed');
```

### Utility Methods
```typescript
// Get low stock products
const lowStockProducts = await dashboardService.getLowStockProducts(10);

// Get users by role
const vendors = await dashboardService.getUsersByRole('vendor');

// Get users by onboarding status
const pendingUsers = await dashboardService.getUsersByOnboardingStatus('pending');
```

## Error Handling

All service methods return a standardized `ApiResponse<T>` interface:

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string | null;
}
```

Example usage:
```typescript
const response = await dashboardService.getAdminStats();
if (response.success && response.data) {
  setStats(response.data);
} else {
  console.error('Error:', response.error);
}
```

## Authentication

The service automatically includes authentication headers via the `apiClient` interceptor. The JWT token is retrieved from `localStorage.getItem('auth_token')`.

## Pagination

Most endpoints support pagination parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 1000 for dashboard queries)

## Real-time Updates

**Note**: Real-time subscriptions (Supabase realtime) have been removed. The following alternatives are recommended:

1. **Manual Refresh**: Call the appropriate fetch method after updates
2. **Polling**: Implement periodic data fetching for critical updates
3. **WebSocket**: Implement WebSocket connection to the API for real-time updates
4. **Server-Sent Events**: Use SSE for push notifications

## Migration Benefits

1. **Centralized Logic**: Business logic is now in the API backend
2. **Better Security**: Database access is controlled through API endpoints
3. **Consistency**: All dashboard data comes through the same API layer
4. **Scalability**: API can be cached, rate-limited, and optimized
5. **Maintainability**: Changes to data structure only need to be made in the API

## Environment Configuration

Ensure the following environment variable is set:
```env
VITE_API_BASE_URL=https://urembo.miniroot.co.ke/api
```

## Testing

To test the integration:

1. Start the urembo-hub-api server
2. Ensure authentication is working
3. Test each dashboard page to verify data loads correctly
4. Test CRUD operations (updating order status, booking status, etc.)

## Future Enhancements

1. **Caching**: Implement client-side caching for frequently accessed data
2. **Optimistic Updates**: Update UI immediately, then sync with server
3. **WebSocket Integration**: Add real-time updates via WebSocket
4. **Error Retry**: Implement automatic retry for failed requests
5. **Offline Support**: Cache data for offline functionality
