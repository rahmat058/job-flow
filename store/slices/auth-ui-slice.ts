import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

/** Client-side auth UI feedback (server session stays in Auth.js). */
type AuthUiState = {
  statusMessage: string | null
  statusVariant: 'success' | 'info' | 'warning' | 'error' | null
  lastVerifiedEmail: string | null
}

const initialState: AuthUiState = {
  statusMessage: null,
  statusVariant: null,
  lastVerifiedEmail: null,
}

const authUiSlice = createSlice({
  name: 'authUi',
  initialState,
  reducers: {
    setAuthStatus(
      state,
      action: PayloadAction<{
        message: string
        variant: NonNullable<AuthUiState['statusVariant']>
      }>,
    ) {
      state.statusMessage = action.payload.message
      state.statusVariant = action.payload.variant
    },
    clearAuthStatus(state) {
      state.statusMessage = null
      state.statusVariant = null
    },
    setLastVerifiedEmail(state, action: PayloadAction<string | null>) {
      state.lastVerifiedEmail = action.payload
    },
  },
})

export const { setAuthStatus, clearAuthStatus, setLastVerifiedEmail } = authUiSlice.actions
export default authUiSlice.reducer
