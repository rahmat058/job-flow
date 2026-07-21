import { configureStore } from '@reduxjs/toolkit'
import authUiReducer from '@/store/slices/auth-ui-slice'
import pipelineReducer from '@/store/slices/pipeline-slice'
import uiReducer from '@/store/slices/ui-slice'
import workspaceUiReducer from '@/store/slices/workspace-ui-slice'

export function makeStore() {
  return configureStore({
    reducer: {
      ui: uiReducer,
      authUi: authUiReducer,
      pipeline: pipelineReducer,
      workspaceUi: workspaceUiReducer,
    },
    devTools: process.env.NODE_ENV !== 'production',
  })
}

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
