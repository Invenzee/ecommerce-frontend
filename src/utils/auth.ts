export const getToken = () => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('token')
    }
    return null
}

export const saveToken = (token: string, userId?: string, role?: string) => {
    if (typeof window !== 'undefined') {
        // Save to localStorage
        localStorage.setItem('token', token)
        if (userId) localStorage.setItem('user_id', userId)
        if (role) localStorage.setItem('role', role)
        localStorage.removeItem("guest_id")

        // Save to cookies for middleware access
        const maxAge = 7 * 24 * 60 * 60 // 7 days
        document.cookie = `token=${token}; path=/; max-age=${maxAge}; SameSite=Lax`

        if (userId) {
            document.cookie = `user_id=${userId}; path=/; max-age=${maxAge}; SameSite=Lax`
        }

        if (role) {
            document.cookie = `role=${role}; path=/; max-age=${maxAge}; SameSite=Lax`
        }
    }
}

export const removeToken = () => {
    if (typeof window !== 'undefined') {
        // Remove from localStorage
        localStorage.removeItem('token')
        localStorage.removeItem('userId')
        localStorage.removeItem('role')

        // Remove from cookies
        document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
        document.cookie = 'user_id=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
        document.cookie = 'role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    }
}

export const getUserRole = () => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('role')
    }
    return null
}

export const getUserId = () => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('user_id')
    }
    return null
}

export const isAuthenticated = () => {
    return !!getToken()
}

export const isAdmin = () => {
    return getUserRole() === 'admin'
}