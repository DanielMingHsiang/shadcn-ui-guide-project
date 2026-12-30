import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"

/** Group related controls with FieldSet + FieldLegend; put checkbox/switch BEFORE its label in horizontal Fields. */
export function FieldsetChoices() {
  return (
    <FieldGroup className="w-full max-w-md">
      <FieldSet>
        <FieldLegend>Notifications</FieldLegend>
        <FieldDescription>Choose what we email you about.</FieldDescription>
        <Field orientation="horizontal">
          <Checkbox id="notify-mentions" defaultChecked />
          <FieldLabel htmlFor="notify-mentions">Mentions</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox id="notify-digest" />
          <FieldLabel htmlFor="notify-digest">Weekly digest</FieldLabel>
        </Field>
      </FieldSet>
      <FieldSeparator />
      <FieldSet>
        <FieldLegend variant="label">Plan</FieldLegend>
        <RadioGroup defaultValue="pro">
          <Field orientation="horizontal">
            <RadioGroupItem value="free" id="plan-free" />
            <FieldLabel htmlFor="plan-free">Free</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <RadioGroupItem value="pro" id="plan-pro" />
            <FieldLabel htmlFor="plan-pro">Pro</FieldLabel>
          </Field>
        </RadioGroup>
      </FieldSet>
      <FieldSeparator />
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle>Public profile</FieldTitle>
          <FieldDescription>Anyone can see your name and avatar.</FieldDescription>
        </FieldContent>
        <Switch id="public-profile" aria-label="Public profile" />
      </Field>
    </FieldGroup>
  )
}
