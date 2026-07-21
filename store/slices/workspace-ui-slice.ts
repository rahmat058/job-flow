import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type ApplicationsFilterState = {
  q: string
  stageId: string
  priority: string
  companyId: string
  jobSourceId: string
  remoteType: string
  employmentType: string
  location: string
  appliedFrom: string
  appliedTo: string
  salaryMin: string
  skill: string
  resumeId: string
}

export const emptyApplicationsFilters = (): ApplicationsFilterState => ({
  q: '',
  stageId: '',
  priority: '',
  companyId: '',
  jobSourceId: '',
  remoteType: '',
  employmentType: '',
  location: '',
  appliedFrom: '',
  appliedTo: '',
  salaryMin: '',
  skill: '',
  resumeId: '',
})

type WorkspaceUiState = {
  headerSearch: string
  applicationsFilters: ApplicationsFilterState
  accountMenuOpen: boolean
}

const initialState: WorkspaceUiState = {
  headerSearch: '',
  applicationsFilters: emptyApplicationsFilters(),
  accountMenuOpen: false,
}

const workspaceUiSlice = createSlice({
  name: 'workspaceUi',
  initialState,
  reducers: {
    setHeaderSearch(state, action: PayloadAction<string>) {
      state.headerSearch = action.payload
    },
    clearHeaderSearch(state) {
      state.headerSearch = ''
    },
    hydrateApplicationsFilters(state, action: PayloadAction<ApplicationsFilterState>) {
      state.applicationsFilters = { ...emptyApplicationsFilters(), ...action.payload }
    },
    setApplicationsFilterField(state, action: PayloadAction<{ key: keyof ApplicationsFilterState; value: string }>) {
      state.applicationsFilters[action.payload.key] = action.payload.value
    },
    clearApplicationsFilters(state) {
      state.applicationsFilters = emptyApplicationsFilters()
    },
    setAccountMenuOpen(state, action: PayloadAction<boolean>) {
      state.accountMenuOpen = action.payload
    },
    toggleAccountMenu(state) {
      state.accountMenuOpen = !state.accountMenuOpen
    },
  },
})

export const {
  setHeaderSearch,
  clearHeaderSearch,
  hydrateApplicationsFilters,
  setApplicationsFilterField,
  clearApplicationsFilters,
  setAccountMenuOpen,
  toggleAccountMenu,
} = workspaceUiSlice.actions

export const selectHeaderSearch = (state: { workspaceUi: WorkspaceUiState }) => state.workspaceUi.headerSearch
export const selectApplicationsFilters = (state: { workspaceUi: WorkspaceUiState }) =>
  state.workspaceUi.applicationsFilters
export const selectAccountMenuOpen = (state: { workspaceUi: WorkspaceUiState }) => state.workspaceUi.accountMenuOpen

export default workspaceUiSlice.reducer
