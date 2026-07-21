import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * JobFlow type-scale tokens use `text-*` (Design.md) — without this, twMerge
 * treats e.g. `text-body` as a text-color class and drops `text-white` on buttons.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: ['display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'small', 'xsmall'],
        },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
