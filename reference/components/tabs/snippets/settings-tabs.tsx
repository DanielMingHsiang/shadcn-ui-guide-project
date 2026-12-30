"use client"

import * as React from "react"
import { BellIcon, ShieldIcon, UserIcon } from "lucide-react"

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export type SettingsSection = {
  value: string
  label: string
  icon: React.ReactNode
  content: React.ReactNode
  disabled?: boolean
}

/**
 * Domain wrapper: typed sections in, vertical line tabs out.
 * `keepMounted` keeps every panel in the DOM, so unsaved input survives tab switches
 * (without it, an inactive panel unmounts and uncontrolled inputs reset).
 */
export function SettingsTabs({
  sections,
  defaultValue = sections.find((s) => !s.disabled)?.value,
}: {
  sections: SettingsSection[]
  defaultValue?: string
}) {
  return (
    <Tabs defaultValue={defaultValue} orientation="vertical" className="w-full gap-6">
      <TabsList variant="line" className="shrink-0">
        {sections.map((s) => (
          <TabsTrigger key={s.value} value={s.value} disabled={s.disabled}>
            {s.icon}
            {s.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {sections.map((s) => (
        <TabsContent key={s.value} value={s.value} keepMounted>
          {s.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}

export default function SettingsTabsDemo() {
  return (
    <SettingsTabs
      sections={[
        {
          value: "profile",
          label: "Profile",
          icon: <UserIcon />,
          content: (
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="settings-name">Display name</FieldLabel>
                <Input id="settings-name" placeholder="Type, then switch tabs" />
              </Field>
            </FieldGroup>
          ),
        },
        {
          value: "notifications",
          label: "Notifications",
          icon: <BellIcon />,
          content: (
            <Field orientation="horizontal">
              <Switch id="settings-email" />
              <FieldLabel htmlFor="settings-email">Email digests</FieldLabel>
            </Field>
          ),
        },
        {
          value: "security",
          label: "Security",
          icon: <ShieldIcon />,
          content: null,
          disabled: true,
        },
      ]}
    />
  )
}
