import { z } from 'zod'

export const pipelineVisibleStagesSchema = z.object({
  stageIds: z.array(z.string().cuid()).max(50),
})

export type PipelineVisibleStagesValues = z.infer<typeof pipelineVisibleStagesSchema>
