export type PipelineCard = {
  id: string
  jobTitle: string
  companyName: string
  stageId: string
  stageSlug: string
  location: string
  priority: string
}

export type PipelineColumn = {
  id: string
  name: string
  slug: string
  color?: string | null
  isTerminal?: boolean
  cards: PipelineCard[]
}

export function pipelineSignature(columns: PipelineColumn[]) {
  return columns
    .map(
      (col) =>
        `${col.id}:${col.name}:${col.color ?? ''}:${col.isTerminal ? 1 : 0}:${col.cards.map((card) => card.id).join(',')}`,
    )
    .join('|')
}

export function moveCardBetweenColumns(
  columns: PipelineColumn[],
  applicationId: string,
  toStageId: string,
): PipelineColumn[] | null {
  const fromColumn = columns.find((col) => col.cards.some((c) => c.id === applicationId))
  const toColumn = columns.find((col) => col.id === toStageId)
  const card = fromColumn?.cards.find((c) => c.id === applicationId)

  if (!fromColumn || !toColumn || !card || fromColumn.id === toColumn.id) return null

  return columns.map((col) => {
    if (col.id === fromColumn.id) {
      return { ...col, cards: col.cards.filter((c) => c.id !== applicationId) }
    }
    if (col.id === toColumn.id) {
      return {
        ...col,
        cards: [...col.cards, { ...card, stageId: toColumn.id, stageSlug: toColumn.slug }],
      }
    }
    return col
  })
}
