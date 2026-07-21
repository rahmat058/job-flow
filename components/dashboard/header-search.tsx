'use client'

import { Search } from 'lucide-react'
import { useHeaderSearch } from '@/hooks/use-header-search'
import { Input } from '@/components/ui/input'

export function HeaderSearch() {
  const { value, setValue, clear, onSubmit } = useHeaderSearch()

  return (
    <form
      className="w-full"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}>
      <Input
        type="search"
        value={value}
        onChange={(event) => {
          const next = event.target.value
          // Native × clear and backspace-to-empty must clear URL immediately,
          // otherwise URL→Redux sync restores the previous query (feels frozen).
          if (!next) {
            clear()
            return
          }
          setValue(next)
        }}
        placeholder="Search anything..."
        aria-label="Search"
        leadingIcon={<Search className="size-4" />}
        className="h-10 rounded-lg bg-neutral-50 [&::-webkit-search-cancel-button]:cursor-pointer"
      />
    </form>
  )
}
