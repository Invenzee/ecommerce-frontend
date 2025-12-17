import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Protected routes configuration
const protectedRoutes = {
    admin: ['/admin/dashboard', '/admin/products', '/admin/categories', '/admin/orders', '/admin/customers', '/admin/settings'],
    user: ['/profile'],
    auth: ['/login']
}

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Get authentication data from cookies
    const token = request.cookies.get('token')?.value
    const userRole = request.cookies.get('role')?.value
    const userId = request.cookies.get('user_id')?.value

    // Check if user is authenticated
    const isAuthenticated = !!token && !!userId

    // Check if route is admin route
    const isAdminRoute = pathname.startsWith('/admin')

    // Check if route is profile route
    const isProfileRoute = pathname === '/profile' || pathname.startsWith('/profile/')

    // Check if route is login route
    const isLoginRoute = pathname === '/login'

    // If user is not authenticated and trying to access protected routes
    if (!isAuthenticated) {
        if (isAdminRoute || isProfileRoute) {
            // Redirect to login page
            const loginUrl = new URL('/login', request.url)
            loginUrl.searchParams.set('redirect', pathname)
            return NextResponse.redirect(loginUrl)
        }
        // Allow access to public routes
        return NextResponse.next()
    }

    // User is authenticated
    if (isAuthenticated) {
        // If trying to access login page while already logged in
        if (isLoginRoute) {
            // Redirect based on role
            if (userRole === 'admin') {
                return NextResponse.redirect(new URL('/admin/dashboard', request.url))
            } else {
                return NextResponse.redirect(new URL('/', request.url))
            }
        }

        // If admin trying to access admin routes - allow
        if (isAdminRoute && userRole === 'admin') {
            return NextResponse.next()
        }

        // If non-admin trying to access admin routes - redirect to home
        if (isAdminRoute && userRole !== 'admin') {
            return NextResponse.redirect(new URL('/', request.url))
        }

        // If user trying to access profile - allow only if they're a regular user
        if (isProfileRoute) {
            if (userRole === 'admin') {
                // Admins should go to admin dashboard instead
                return NextResponse.redirect(new URL('/admin/dashboard', request.url))
            }
            // Regular users can access profile
            return NextResponse.next()
        }
    }

    // Allow all other routes
    return NextResponse.next()
}

// Configure which routes the middleware should run on
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files (images, etc)
         */
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\.png|.*\\.jpg|.*\\.jpeg|.*\\.svg|.*\\.gif).*)',
    ],
}
