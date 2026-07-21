'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Select } from '@/components/ui/select'
import { STAGE_COLOR_OPTIONS } from '@/schemas/stage.schema'

export function StageFormModal({
  open,
  mode,
  initialName = '',
  initialColor = '#14856E',
  initialTerminal = false,
  submitting,
  onClose,
  onSubmit,
}: {
  open: boolean
  mode: 'create' | 'edit'
  initialName?: string
  initialColor?: string
  initialTerminal?: boolean
  submitting?: boolean
  onClose: () => void
  onSubmit: (values: { name: string; color: string; isTerminal: boolean }) => void
}) {
  const [name, setName] = useState(initialName)
  const [color, setColor] = useState(initialColor)
  const [isTerminal, setIsTerminal] = useState(initialTerminal)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'create' ? 'Add pipeline stage' : 'Rename stage'}
      footer={
        <>
          <Button type="button" variant="cancel" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={submitting || name.trim().length < 2}
            onClick={() => onSubmit({ name: name.trim(), color, isTerminal })}>
            {submitting ? 'Saving…' : mode === 'create' ? 'Add stage' : 'Save'}
          </Button>
        </>
      }>
      <div className="space-y-4">
        <FormField label="Name">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Take-home"
            autoFocus
          />
        </FormField>
        <FormField label="Color">
          <Select value={color} onChange={(e) => setColor(e.target.value)}>
            {STAGE_COLOR_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>
        <Checkbox
          checked={isTerminal}
          onChange={(e) => setIsTerminal(e.target.checked)}
          label="Closed / terminal stage (offer outcomes, etc.)"
        />
      </div>
    </Modal>
  )
}
