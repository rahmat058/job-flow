import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import {
  moveCardBetweenColumns,
  type PipelineCard,
  type PipelineColumn,
} from '@/types/pipeline'

type PipelineState = {
  columns: PipelineColumn[]
  activeCardId: string | null
  isMoving: boolean
  snapshot: PipelineColumn[] | null
}

const initialState: PipelineState = {
  columns: [],
  activeCardId: null,
  isMoving: false,
  snapshot: null,
}

const pipelineSlice = createSlice({
  name: 'pipeline',
  initialState,
  reducers: {
    hydratePipeline(state, action: PayloadAction<PipelineColumn[]>) {
      if (state.isMoving) return
      state.columns = action.payload
      state.snapshot = null
      state.activeCardId = null
    },
    setActiveCardId(state, action: PayloadAction<string | null>) {
      state.activeCardId = action.payload
    },
    beginMoveCard(
      state,
      action: PayloadAction<{ applicationId: string; toStageId: string }>,
    ) {
      const next = moveCardBetweenColumns(
        state.columns,
        action.payload.applicationId,
        action.payload.toStageId,
      )
      if (!next) return
      state.snapshot = state.columns
      state.columns = next
      state.isMoving = true
      state.activeCardId = null
    },
    commitMoveCard(state) {
      state.isMoving = false
      state.snapshot = null
    },
    rollbackMoveCard(state) {
      if (state.snapshot) state.columns = state.snapshot
      state.snapshot = null
      state.isMoving = false
      state.activeCardId = null
    },
    resetPipeline() {
      return initialState
    },
  },
})

export const {
  hydratePipeline,
  setActiveCardId,
  beginMoveCard,
  commitMoveCard,
  rollbackMoveCard,
  resetPipeline,
} = pipelineSlice.actions

export const selectPipelineColumns = (state: { pipeline: PipelineState }) => state.pipeline.columns
export const selectPipelineActiveCardId = (state: { pipeline: PipelineState }) =>
  state.pipeline.activeCardId
export const selectPipelineIsMoving = (state: { pipeline: PipelineState }) => state.pipeline.isMoving
export const selectPipelineActiveCard = (state: {
  pipeline: PipelineState
}): PipelineCard | null => {
  const id = state.pipeline.activeCardId
  if (!id) return null
  for (const column of state.pipeline.columns) {
    const card = column.cards.find((item) => item.id === id)
    if (card) return card
  }
  return null
}

export default pipelineSlice.reducer
