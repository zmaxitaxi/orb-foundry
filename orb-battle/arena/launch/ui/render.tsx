import { cn } from "@/lib/utils"
import { renderToStaticMarkup as html } from "react-dom/server"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Badge } from "@/components/ui/badge"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Switch } from "@/components/ui/switch"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  ArrowRight,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Check,
  Flag,
  LayoutGrid,
  Link2,
  MessageSquareText,
  Music2,
  Play,
  Settings,
  Shuffle,
  UserRound,
  UsersRound,
  Vote,
  X,
} from "lucide-react"

function HomeActions() {
  return (
    <div id="launch">
      <p className="homeLead">Pick your fighters and watch them battle.</p>
      <div className="primary">
        <Button id="quickBattle" size="lg">
          <Play aria-hidden="true" /> Play battle
        </Button>
        <Button id="quickRace" size="lg">
          <Play aria-hidden="true" /> Quick race
        </Button>
        <Button id="create" size="lg">
          Create battle <ArrowRight data-icon="inline-end" />
        </Button>
        <Button id="makeRace" size="lg">
          Create race <Flag data-icon="inline-end" />
        </Button>
      </div>
      <ButtonGroup className="row" aria-label="Explore">
        <Button variant="outline" id="browse">
          <LayoutGrid data-icon="inline-start" />
          Orb catalog
        </Button>
        <Button variant="outline" id="musicRace">
          <Music2 data-icon="inline-start" />
          Music race
        </Button>
        <Button variant="outline" id="showStats">
          <ChartNoAxesCombined data-icon="inline-start" />
          Scaling
        </Button>
        <Button variant="outline" id="watch">
          <Play data-icon="inline-start" />
          Watch feed
        </Button>
        <Button variant="outline" id="watchRace">
          <Play data-icon="inline-start" />
          Watch feed
        </Button>
      </ButtonGroup>
    </div>
  )
}

function Feedback({ prefix }: { prefix: string }) {
  const category = prefix + "Topic",
    message = prefix + "Message"
  return (
    <form className="feedbackForm">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={category}>Topic</FieldLabel>
          <NativeSelect id={category} aria-label="Feedback category" className="w-full">
            {["Suggestion", "Bug", "Orb idea", "Other"].map((item) => (
              <NativeSelectOption key={item}>{item}</NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor={message}>Message</FieldLabel>
          <Textarea
            id={message}
            aria-label="Feedback"
            required
            minLength={3}
            maxLength={500}
            placeholder="What would you change?"
            aria-describedby={prefix + "Info"}
          />
          <FieldDescription id={prefix + "Info"}>
            Only the team can see this. Leave out personal details.
          </FieldDescription>
        </Field>
        <Button type="submit" size="lg">
          Send feedback
        </Button>
        <div role="status" aria-live="polite" />
      </FieldGroup>
      {prefix !== "dialog" && <a href="/privacy">Privacy policy</a>}
    </form>
  )
}

function PrivacyOptions({ prefix }: { prefix: string }) {
  return (
    <>
      <summary>Feedback &amp; privacy</summary>
      <label className="prefRow">
        Studio insights
        <NativeSelect aria-label="Studio insights" className="w-full">
          <NativeSelectOption value="off">Off</NativeSelectOption>
          <NativeSelectOption value="session">Session only</NativeSelectOption>
          <NativeSelectOption value="return">Include return visits</NativeSelectOption>
        </NativeSelect>
      </label>
      <Feedback prefix={prefix} />
    </>
  )
}

// A native dialog keeps focus restoration and Escape handling in the host application.
function FeedbackContent() {
  return (
    <>
      <Button type="button" aria-label="Close feedback" className="dismiss" variant="ghost" size="icon">
        <X />
      </Button>
      <small></small>
      <h2 id="feedbackTitle">Give feedback</h2>
      <Feedback prefix="dialog" />
    </>
  )
}

// Project the installed components' slots onto controls owned by the simulation.
const primitives = html(
  <>
    <Input />
    <Textarea />
    <NativeSelect />
    <Badge variant="outline" />
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell />
        </TableRow>
      </TableBody>
    </Table>
    <ToggleGroup type="single">
      <ToggleGroupItem value="choice">Choice</ToggleGroupItem>
    </ToggleGroup>
    <Switch size="sm" />
  </>,
)
// Host controls already size themselves to the responsive game preview.
function nativeClasses(classes: string) {
  return cn(
    classes
      .replaceAll("&amp;", "&")
      .replaceAll("&#x27;", "'")
      .split(/\s+/)
      .filter((token) => !/^(h-\d+|w-full|min-w-\d+|shrink-0|whitespace-nowrap|inline-flex)$/.test(token)),
  )
}
const slots = Object.fromEntries(
  Array.from(primitives.matchAll(/<[^>]+data-slot="([^"]+)"[^>]*>/g), ([tag, slot]) => [
    slot,
    nativeClasses(tag.match(/class="([^"]*)"/)?.[1] || ""),
  ]),
)
const variants = ["default", "outline", "ghost", "secondary", "destructive", "link"] as const
const icons = {
  settingsButton: Settings,
  studioAccount: UserRound,
  openDiscover: UsersRound,
  weeklyVote: Vote,
  openFeedback: MessageSquareText,
  shareMatch: Link2,
  mix: Shuffle,
  swap: ArrowLeftRight,
  donePrefs: Check,
}
export const content = {
  home: html(<HomeActions />),
  dialog: html(<FeedbackContent />),
  battlePrefs: html(<PrivacyOptions prefix="battle" />),
  racePrefs: html(<PrivacyOptions prefix="race" />),
  slots,
  buttons: {
    ...Object.fromEntries(variants.map((variant) => [variant, nativeClasses(buttonVariants({ variant }))])),
    artwork: buttonVariants({ variant: "ghost" })
      .split(" ")
      .filter((t) => t.startsWith("focus-visible:") || t.startsWith("disabled:"))
      .join(" "),
  },
  icons: Object.fromEntries(
    Object.entries(icons).map(([id, Icon]) => [
      id,
      html(<Icon aria-hidden="true" data-icon="inline-start" />),
    ]),
  ),
}
