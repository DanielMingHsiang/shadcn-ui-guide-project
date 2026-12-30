"use client"

import * as React from "react"
import { CheckboxGroup } from "@base-ui/react/checkbox-group"

import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"

const channels = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push notifications" },
]

/**
 * "Select all" with Base UI CheckboxGroup: the `parent` checkbox derives checked/indeterminate
 * from the group value, so no manual tri-state bookkeeping. The installed Checkbox only styles
 * data-checked, so the className below gives the mixed state a filled box and a dash.
 */
export default function SelectAllCheckbox() {
  const [value, setValue] = React.useState<string[]>(["email"])

  return (
    <FieldSet className="w-full max-w-xs">
      <FieldLegend variant="label">Notify me via</FieldLegend>
      <CheckboxGroup
        value={value}
        onValueChange={setValue}
        allValues={channels.map((c) => c.value)}
      >
        <FieldGroup className="gap-3">
          <Field orientation="horizontal">
            <Checkbox
              id="channel-all"
              parent
              className="data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground data-indeterminate:before:h-0.5 data-indeterminate:before:w-2 data-indeterminate:before:rounded-full data-indeterminate:before:bg-current data-indeterminate:[&_svg]:hidden"
            />
            <FieldLabel htmlFor="channel-all">All channels</FieldLabel>
          </Field>
          {channels.map((channel) => (
            <Field key={channel.value} orientation="horizontal" className="pl-6">
              <Checkbox
                id={`channel-${channel.value}`}
                name="channels"
                value={channel.value}
              />
              <FieldLabel
                htmlFor={`channel-${channel.value}`}
                className="font-normal"
              >
                {channel.label}
              </FieldLabel>
            </Field>
          ))}
        </FieldGroup>
      </CheckboxGroup>
    </FieldSet>
  )
}
