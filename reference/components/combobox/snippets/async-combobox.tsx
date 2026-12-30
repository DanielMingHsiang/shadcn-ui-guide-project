"use client"

import * as React from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { Field, FieldLabel } from "@/components/ui/field"

/**
 * Async / server-side search.
 * - filter={null} turns off Base UI's built-in filtering: the list shows exactly `items`.
 * - onInputValueChange drives the (debounced) request; stale responses are ignored.
 * - Replace `searchUsers` with a fetch to your API route.
 */
type User = { value: string; label: string; email: string }

const directory: User[] = [
  { value: "u1", label: "Ada Lovelace", email: "ada@example.com" },
  { value: "u2", label: "Alan Turing", email: "alan@example.com" },
  { value: "u3", label: "Grace Hopper", email: "grace@example.com" },
  { value: "u4", label: "Linus Torvalds", email: "linus@example.com" },
  { value: "u5", label: "Margaret Hamilton", email: "margaret@example.com" },
]

function searchUsers(query: string): Promise<User[]> {
  const q = query.trim().toLowerCase()
  return new Promise((resolve) =>
    setTimeout(() => resolve(directory.filter((u) => u.label.toLowerCase().includes(q))), 300)
  )
}

export default function AsyncCombobox() {
  const [value, setValue] = React.useState<User | null>(null)
  const [query, setQuery] = React.useState("")
  const [items, setItems] = React.useState<User[]>([])
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    let active = true
    setLoading(true)
    const id = setTimeout(async () => {
      const result = await searchUsers(query)
      if (!active) return
      setItems(result)
      setLoading(false)
    }, 200)
    return () => {
      active = false
      clearTimeout(id)
    }
  }, [query])

  // Keep the selected user in the list so it stays selectable/visible while results change.
  const shown = value && !items.some((u) => u.value === value.value) ? [value, ...items] : items

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="assignee">Assignee</FieldLabel>
      <Combobox
        items={shown}
        filter={null}
        value={value}
        onValueChange={setValue}
        onInputValueChange={setQuery}
        isItemEqualToValue={(a: User, b: User) => a.value === b.value}
      >
        <ComboboxInput id="assignee" placeholder="Search people…" />
        <ComboboxContent>
          <ComboboxEmpty>{loading ? "Searching…" : "No people found."}</ComboboxEmpty>
          <ComboboxList>
            {(user: User) => (
              <ComboboxItem key={user.value} value={user}>
                <div className="flex flex-col">
                  <span>{user.label}</span>
                  <span className="text-xs text-muted-foreground">{user.email}</span>
                </div>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  )
}
