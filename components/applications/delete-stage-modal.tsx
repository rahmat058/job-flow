'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { Modal } from '@/components/ui/modal'
import { Select } from '@/components/ui/select'
import type { PipelineColumn } from '@/types/pipeline'

export function DeleteStageModal({
  open,
  column,
  otherColumns,
  submitting,
  onClose,
  onConfirm,
}: {
  open: boolean
  column: PipelineColumn | null
  otherColumns: PipelineColumn[]
  submitting?: boolean
  onClose: () => void
  onConfirm: (moveToStageId?: string) => void
}) {
  const needsMove = (column?.cards.length ?? 0) > 0
  const [moveToStageId, setMoveToStageId] = useState(otherColumns[0]?.id ?? '')

  if (!column) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Delete “${column.name}”?`}
      footer={
        <>
          <Button type="button" variant="cancel" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            disabled={submitting || (needsMove && !(moveToStageId || otherColumns[0]?.id))}
            onClick={() =>
              onConfirm(needsMove ? moveToStageId || otherColumns[0]?.id : undefined)
            }>
            {submitting ? 'Deleting…' : 'Delete column'}
          </Button>
        </>
      }>
      {needsMove ? (
        <div className="space-y-3">
          <p>
            This stage has <strong>{column.cards.length}</strong> application
            {column.cards.length === 1 ? '' : 's'}. Move them to another stage before deleting.
          </p>
          <FormField label="Move applications to">
            <Select
              value={moveToStageId || otherColumns[0]?.id || ''}
              onChange={(e) => setMoveToStageId(e.target.value)}>
              {otherColumns.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      ) : (
        <p>This empty column will be removed from your pipeline. This cannot be undone.</p>
      )}
    </Modal>
  )
}
