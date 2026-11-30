import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { User, AuthState, LoginCredentials } from '@/types/auth'
import { apiClient } from '@/api/client'
import { API_ENDPOINTS } from '@/api/endpoints'
import { queryClient } from '@/lib/query-client'
import { authService } from '@/services/auth.service'

interface AuthStore extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
  setUser: (user: User | null) => void
  setTokens: (accessToken: string, refreshToken: string) => void
  initialize: () => Promise<void>
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: true,

      login: async (credentials: LoginCredentials) => {
        console.log('[AUTH DEBUG] LOGIN_REQUEST', { credentials: credentials.email })
        set({ isLoading: true })
        try {
          const response = await authService.login(credentials)
          console.log('[AUTH DEBUG] LOGIN_SUCCESS', { response })
          const { access_token, refresh_token, user } = response

          console.log('[AUTH DEBUG] TOKENS_SAVED', {
            access_token_present: !!access_token,
            refresh_token_present: !!refresh_token,
            access_token_key: localStorage.getItem('access_token'),
            refresh_token_key: localStorage.getItem('refresh_token'),
          })

          localStorage.setItem('access_token', access_token)
          localStorage.setItem('refresh_token', refresh_token)

          console.log('[AUTH DEBUG] USER_SET', { user, isAuthenticated: true })

          set({
            user,
            accessToken: access_token,
            refreshToken: refresh_token,
            isAuthenticated: true,
            isLoading: false,
          })

          queryClient.invalidateQueries()
        } catch (error: any) {
          console.log('[AUTH DEBUG] LOGIN_ERROR', { message: error?.message, status: error?.response?.status })
          set({ isLoading: false })
          throw error
        }
      },

      logout: async () => {
        try {
          const storedRefreshToken = localStorage.getItem('refresh_token')
          if (storedRefreshToken) {
            await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT, {
              refreshToken: storedRefreshToken,
            })
          }
        } catch {
          // Continue with logout even if API call fails
        }

        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')

        queryClient.clear()

        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
        })
      },

      setUser: (user: User | null) => {
        set({ user, isAuthenticated: !!user })
      },

      setTokens: (accessToken: string, newRefreshToken: string) => {
        localStorage.setItem('access_token', accessToken)
        localStorage.setItem('refresh_token', newRefreshToken)
        set({ accessToken, refreshToken: newRefreshToken, isAuthenticated: true })
      },

      initialize: async () => {
        // Link-only access: tokens are not required. Clear any stale session
        // left in storage from the old sign-in flow and let the backend
        // resolve the default workspace account.
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')

        try {
          const response = await apiClient.get<{ success: boolean; data: { id: string; tenantId: string; branchId: string | null; fullName: string; email: string; role: string } }>(
            '/auth/me'
          )
          const meData = response.data.data
          const normalizedRole = typeof meData.role === 'string' ? meData.role.toLowerCase() : 'owner'

          const user: User = {
            id: meData.id,
            email: meData.email,
            full_name: meData.fullName,
            role: normalizedRole as any,
            branch_id: meData.branchId,
            tenant_id: meData.tenantId,
            status: 'active',
            last_login_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
          }

          set({
            user,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch {
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
          })
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
