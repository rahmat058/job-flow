import { createSlice, type PayloadAction, nanoid } from '@reduxjs/toolkit'

export type ToastVariant = 'success' | 'info' | 'warning' | 'error'

export type ToastItem = {
  id: string
  title?: string
  message: string
  variant: ToastVariant
}

type UiState = {
  toasts: ToastItem[]
  mobileNavOpen: boolean
  contactFormSent: boolean
}

const initialState: UiState = {
  toasts: [],
  mobileNavOpen: false,
  contactFormSent: false,
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    pushToast: {
      reducer(state, action: PayloadAction<ToastItem>) {
        state.toasts.push(action.payload)
      },
      prepare(input: Omit<ToastItem, 'id'> & { id?: string }) {
        return {
          payload: {
            id: input.id ?? nanoid(),
            title: input.title,
            message: input.message,
            variant: input.variant,
          },
        }
      },
    },
    dismissToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload)
    },
    clearToasts(state) {
      state.toasts = []
    },
    setMobileNavOpen(state, action: PayloadAction<boolean>) {
      state.mobileNavOpen = action.payload
    },
    toggleMobileNav(state) {
      state.mobileNavOpen = !state.mobileNavOpen
    },
    setContactFormSent(state, action: PayloadAction<boolean>) {
      state.contactFormSent = action.payload
    },
  },
})

export const {
  pushToast,
  dismissToast,
  clearToasts,
  setMobileNavOpen,
  toggleMobileNav,
  setContactFormSent,
} = uiSlice.actions
export default uiSlice.reducer
