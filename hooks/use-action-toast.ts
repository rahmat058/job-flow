'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useTransition } from 'react'
import type { ActionResult } from '@/lib/action-result'
import { useAppDispatch } from '@/store/hooks'
import { pushToast } from '@/store/slices/ui-slice'

type RunOptions = {
  successMessage?: string
  errorMessage?: string
  redirectTo?: string
  refresh?: boolean
  onSuccess?: (result: ActionResult<unknown>) => void
  onError?: (error: string) => void
}

/** Run a server action with toast feedback + optional navigation. */
export function useActionToast() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const runAsync = useCallback(
    async (action: () => Promise<ActionResult<unknown>>, options: RunOptions = {}) => {
      const result = await action()
      if (!result.ok) {
        const error = result.error ?? options.errorMessage ?? 'Something went wrong.'
        dispatch(pushToast({ message: error, variant: 'error' }))
        options.onError?.(error)
        return result
      }

      dispatch(
        pushToast({
          message: result.message ?? options.successMessage ?? 'Done.',
          variant: 'success',
        }),
      )
      options.onSuccess?.(result)
      if (options.redirectTo) router.push(options.redirectTo)
      if (options.refresh !== false) router.refresh()
      return result
    },
    [dispatch, router],
  )

  const run = useCallback(
    (action: () => Promise<ActionResult<unknown>>, options: RunOptions = {}) => {
      startTransition(() => {
        void runAsync(action, options)
      })
    },
    [runAsync],
  )

  return { pending, run, runAsync }
}
