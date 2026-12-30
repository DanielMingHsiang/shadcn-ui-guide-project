# Choosing between similar components — authored guide

> Non-official. Each row links to the item's AI guide (or official docs for generated-only items). Official control-choice list: `.claude/skills/shadcn/rules/forms.md` → "Choosing form controls".

## Overlays: something appears above the page

| Situation | Use | Why not the others |
|---|---|---|
| Focused task: form, settings, share panel | [Dialog](../components/dialog/AI-GUIDE.md) | modal, centered, Escape/outside click closes |
| Destructive or irreversible confirmation | [AlertDialog](../components/alert-dialog/AI-GUIDE.md) | requires an explicit choice; outside click does not dismiss |
| Large editor or detail panel at a screen edge | [Sheet](../components/sheet/AI-GUIDE.md) | more room than a dialog, keeps page context visible |
| Mobile bottom panel, drag to close | [Drawer](../components/drawer/AI-GUIDE.md) | touch-first; pair with Dialog on desktop for responsive UIs |
| Small interactive UI anchored to a trigger (filters, pickers) | [Popover](../components/popover/AI-GUIDE.md) | non-modal, positioned next to the trigger |
| Read-only preview on hover (profile card, link preview) | [HoverCard](../components/hover-card/AI-GUIDE.md) | opens on hover/focus, not on click |
| Short label for an icon or truncated text | [Tooltip](../components/tooltip/AI-GUIDE.md) | text only; never put interactive content in it |
| List of actions from a button | [DropdownMenu](../components/dropdown-menu/AI-GUIDE.md) | menu semantics + keyboard navigation |
| Right-click actions | [ContextMenu](../components/context-menu/AI-GUIDE.md) | same items as a DropdownMenu, opened by right-click |
| App-style top menu bar (File, Edit, View) | [Menubar](../components/menubar/AI-GUIDE.md) | several menus with roving focus |
| Search across commands or pages | [Command](../components/command/AI-GUIDE.md) in a dialog | type-to-filter list with keyboard selection |

## Picking a value

| Situation | Use | Notes |
|---|---|---|
| One option from a short fixed list | [Select](../components/select/AI-GUIDE.md) | Base UI Select needs `items`; value can be `null` |
| Same, but must work without JS or as a native mobile picker | [NativeSelect](../components/native-select/AI-GUIDE.md) | a real `<select>` |
| Long or searchable list, async options, creatable values | [Combobox](../components/combobox/AI-GUIDE.md) | input + filtered popup |
| Free-form search over actions, not a form value | [Command](../components/command/AI-GUIDE.md) | not a form control |
| 2–7 visible choices, single or multiple | [ToggleGroup](../components/toggle-group/AI-GUIDE.md) or [RadioGroup](../components/radio-group/AI-GUIDE.md) | ToggleGroup for compact segmented controls, RadioGroup for labeled form options |
| On/off setting that applies immediately | [Switch](../components/switch/AI-GUIDE.md) | |
| Boolean inside a form submitted later, or multiple selection | [Checkbox](../components/checkbox/AI-GUIDE.md) | |
| A number in a range | [Slider](../components/slider/AI-GUIDE.md) | with the installed wrapper always pass arrays (`[50]`, `[20, 80]`) |
| A date or range | [DatePicker](../components/date-picker/AI-GUIDE.md) (Popover + Calendar) or an inline [Calendar](../components/calendar/AI-GUIDE.md) | |
| Verification code | [InputOTP](../components/input-otp/AI-GUIDE.md) | |
| Text with a button, icon or prefix inside the box | [InputGroup](../components/input-group/AI-GUIDE.md) | use `InputGroupInput`, not `Input` |

## Feedback

| Situation | Use |
|---|---|
| Transient result of an action ("Saved", "Copied") | [Toast](../components/toast/AI-GUIDE.md) |
| Persistent message in the page flow (warning, info, error summary) | [Alert](../components/alert/AI-GUIDE.md) |
| Nothing to show yet (no results, first run) | [Empty](../components/empty/AI-GUIDE.md) |
| Content loading with a known shape | [Skeleton](../components/skeleton/docs.official.md) |
| Indeterminate wait in a button or small area | [Spinner](../components/spinner/docs.official.md) |
| Determinate progress | [Progress](../components/progress/AI-GUIDE.md) |
| Field-level validation message | `FieldError` ([Field](../components/field/AI-GUIDE.md)) |

## Disclosure and layout

| Situation | Use |
|---|---|
| Switch between peer views of the same object | [Tabs](../components/tabs/AI-GUIDE.md) |
| Several expandable sections (FAQ, settings groups) | [Accordion](../components/accordion/AI-GUIDE.md) |
| One expandable region with a custom trigger | [Collapsible](../components/collapsible/AI-GUIDE.md) |
| App navigation shell | [Sidebar](../components/sidebar/AI-GUIDE.md) |
| Site header with dropdown sections | [NavigationMenu](../components/navigation-menu/AI-GUIDE.md) |
| Path to the current page | [Breadcrumb](../components/breadcrumb/AI-GUIDE.md) |
| User-resizable split panes | [Resizable](../components/resizable/AI-GUIDE.md) |
| Custom-styled scroll region | [ScrollArea](../components/scroll-area/AI-GUIDE.md) |

## Displaying data

| Situation | Use |
|---|---|
| Static table markup | [Table](../components/table/AI-GUIDE.md) |
| Sorting, filtering, pagination, selection | [DataTable](../components/data-table/AI-GUIDE.md) (Table + TanStack Table) |
| Grouped content block with header/footer | [Card](../components/card/AI-GUIDE.md) |
| List rows with media, title, description and actions | [Item](../components/item/AI-GUIDE.md) |
| Charts | [Chart](../components/chart/AI-GUIDE.md) (Recharts + `ChartConfig`), gallery in `reference/charts/INDEX.md` |

## AI and chat UIs

| Situation | Use |
|---|---|
| Full chat surface | [Chat](../ai-elements/chat/AI-GUIDE.md) (AI Element) |
| A single message bubble with role styling | [Message](../ai-elements/message/AI-GUIDE.md) (AI Element) on top of the [message](../components/message/AI-GUIDE.md) component |
| Auto-scrolling message list with streaming | [MessageScroller](../components/message-scroller/AI-GUIDE.md) |
| Chat input with attachments and submit | [PromptInput](../ai-elements/prompt-input/AI-GUIDE.md) |
| Tool calls, steps, agent activity | [Tool](../ai-elements/tool/AI-GUIDE.md), [Trace](../components/trace/AI-GUIDE.md) |
| Highlighted code (static or streaming) | [CodeBlock](../components/code-block/AI-GUIDE.md) |
