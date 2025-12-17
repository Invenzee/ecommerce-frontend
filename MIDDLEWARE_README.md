# Authentication Middleware Documentation

## Overview
Yeh middleware Next.js application mein authentication aur authorization handle karta hai.

## Features

### 1. Authentication Check
- User login hai ya nahi check karta hai
- Cookies se `token`, `userId`, aur `role` read karta hai

### 2. Role-Based Access Control

#### Admin Users (`role: 'admin'`)
- ✅ **Access**: `/admin/dashboard`, `/admin/products`, `/admin/categories`, etc.
- ❌ **Blocked**: `/profile` (redirect to `/admin/dashboard`)
- ❌ **Blocked**: `/login` (redirect to `/admin/dashboard`)

#### Regular Users (`role: 'user'`)
- ✅ **Access**: `/profile`, `/`, public routes
- ❌ **Blocked**: `/admin/*` routes (redirect to `/`)
- ❌ **Blocked**: `/login` (redirect to `/`)

#### Unauthenticated Users (Not logged in)
- ✅ **Access**: `/`, `/products`, `/categories`, etc. (public routes)
- ❌ **Blocked**: `/admin/*` (redirect to `/login`)
- ❌ **Blocked**: `/profile` (redirect to `/login`)

## How It Works

### Login Flow
1. User login karta hai (`/login` page se)
2. API se response aata hai with `token`, `userId`, and `role`
3. `saveToken()` function inn values ko save karta hai:
   - **localStorage**: `token`, `userId`, `role`
   - **Cookies**: `token`, `userId`, `role` (7 days expiry)
4. Redirect hota hai based on role:
   - Admin → `/admin/dashboard`
   - User → `/`

### Middleware Protection
1. Har page request pe middleware run hota hai
2. Cookies se authentication data read hota hai
3. Route aur role ke basis pe decision hota hai:
   - Allow access
   - Redirect to login
   - Redirect to appropriate page

## Cookies Details

```javascript
// Set karte waqt
document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`
document.cookie = `userId=${userId}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`
document.cookie = `role=${role}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`

// Remove karte waqt
document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
document.cookie = 'userId=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
document.cookie = 'role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
```

## API Response Expected Format

```typescript
{
  data: {
    token: string,
    user: {
      _id: string,        // or id
      name: string,
      email: string,
      role: 'admin' | 'user'
    }
  }
}
```

## Utility Functions

### `src/utils/auth.ts`

```typescript
// Save authentication data
saveToken(token: string, userId?: string, role?: string)

// Get authentication data
getToken() // returns token
getUserId() // returns userId
getUserRole() // returns role

// Check authentication status
isAuthenticated() // returns boolean
isAdmin() // returns boolean

// Remove authentication data (logout)
removeToken()
```

## Usage Example

### Login
```typescript
import { saveToken } from "@/utils/auth";

// On successful login
const response = await loginAPI({ email, password });
saveToken(
  response.data.token,
  response.data.user._id,
  response.data.user.role
);
```

### Logout
```typescript
import { removeToken } from "@/utils/auth";
import { useRouter } from "next/navigation";

const handleLogout = () => {
  removeToken();
  router.push("/login");
};
```

### Check Authentication in Component
```typescript
import { isAuthenticated, isAdmin } from "@/utils/auth";

const MyComponent = () => {
  if (!isAuthenticated()) {
    return <div>Please login</div>;
  }
  
  if (isAdmin()) {
    return <AdminDashboard />;
  }
  
  return <UserProfile />;
};
```

## Routes Configuration

### Protected Admin Routes
```typescript
[
  '/admin/dashboard',
  '/admin/products',
  '/admin/categories',
  '/admin/orders',
  '/admin/customers',
  '/admin/settings'
]
```

### Protected User Routes
```typescript
[
  '/profile'
]
```

### Public Routes
All other routes jo admin ya user protected nahi hain

## Testing

### Test Admin Login
1. Admin credentials se login karein
2. Automatically `/admin/dashboard` pe redirect hoga
3. `/profile` access karne pe wapas `/admin/dashboard` redirect hoga

### Test User Login
1. Regular user credentials se login karein
2. Automatically `/` pe redirect hoga
3. `/admin/*` access karne pe wapas `/` redirect hoga

### Test Unauthenticated Access
1. Bina login ke `/profile` ya `/admin/dashboard` access karein
2. Automatically `/login` pe redirect hoga with `?redirect=` parameter

## Redirect with Return URL

Agar user login nahi hai aur protected route access karta hai:
```
/login?redirect=/profile
```

Login ke baad, user original requested page pe redirect ho sakta hai (future implementation).

## Security Notes

- ✅ Cookies `SameSite=Lax` ke saath set hote hain
- ✅ 7 days expiry
- ✅ path=/  (sab routes ke liye accessible)
- ⚠️ Production mein `Secure` flag add karein for HTTPS
- ⚠️ HttpOnly cookies backend se set karne consider karein for better security

## Troubleshooting

### Problem: Middleware redirect loop
**Solution**: Check ke cookies properly set ho rahe hain. Browser DevTools → Application → Cookies check karein.

### Problem: Role-based redirect nahi ho raha
**Solution**: API response mein `role` field check karein. Ensure it returns either 'admin' or 'user'.

### Problem: Login ke baad bhi protected routes access nahi ho rahe
**Solution**: Cookies expiry check karein. `saveToken()` properly call ho raha hai ya nahi verify karein.
