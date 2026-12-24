"use client";

import { useState, type ReactNode } from "react";
import {
  Alert,
  Badge,
  Badges,
  Button,
  ButtonRow,
  Card,
  CardBody,
  CardCta,
  CardGrid,
  CardMeta,
  CardTitle,
  CardTop,
  Checkbox,
  ChevronDownIcon,
  CodeBlock,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  CopyIcon,
  CursorIcon,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Display,
  DownloadIcon,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Eyebrow,
  Field,
  Form,
  HandIcon,
  IconButton,
  Input,
  Kbd,
  Lead,
  LinkCard,
  LinkIcon,
  Mark,
  moveTreeItem,
  Prose,
  Radio,
  RedoIcon,
  SectionLabel,
  Select,
  Spacer,
  Switch,
  Table,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  Tags,
  Textarea,
  ThemeToggle,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  Tooltip,
  TrashIcon,
  TreeList,
  UndoIcon,
  type TreeListItem,
} from "@toyonix/web-kit/react";
import { ICONS } from "../(site)/tool-ui-demo";

const COLORS = [
  "bg",
  "surface",
  "surface-2",
  "text",
  "text-muted",
  "accent",
  "accent-text",
  "accent-2",
  "success",
  "warning",
  "danger",
  "card-1",
  "card-2",
  "card-3",
];

const LAYERS: TreeListItem[] = [
  { id: "plate", label: "plate_cutout", leading: "+", meta: "outline" },
  { id: "footprints", label: "key_footprints", depth: 1, leading: "+", meta: "rect ×18" },
  { id: "board", label: "board_edge", depth: 1, leading: "+", meta: "rectangle" },
  { id: "holes", label: "mounting_holes", leading: "⧉", meta: "circle ×5" },
];

/**
 * One picture in docs/components.md, taken by scripts/screenshots.mjs. `open` is what the script
 * does to the element marked data-target first; `className` leaves room for what opens.
 */
function Shot({
  name,
  open,
  className = "",
  children,
}: {
  name: string;
  open?: "click" | "contextmenu" | "hover";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-shot={name} data-open={open} className={`w-[760px] bg-bg p-6 ${className}`}>
      {children}
    </div>
  );
}

export default function ComponentShots() {
  const [layers, setLayers] = useState(LAYERS);
  const [layer, setLayer] = useState<string | null>("board");

  return (
    <main className="grid justify-center gap-10 py-[60vh]">
      <Shot name="colors">
        <div className="grid grid-cols-7 gap-2.5">
          {COLORS.map((color) => (
            <div key={color} className="border-[2.5px] border-border bg-surface">
              <div className="h-12 border-b border-border" style={{ background: `var(--tx-${color})` }} />
              <div className="px-1.5 py-1 font-mono text-[11px]">{color}</div>
            </div>
          ))}
        </div>
      </Shot>

      <Shot name="text">
        <Eyebrow>Engineer · keyboards · web</Eyebrow>
        <Display>
          I build <em>small things</em>
        </Display>
        <Lead>A short introduction under the headline, in a quieter color.</Lead>
        <SectionLabel>Projects</SectionLabel>
        <p>
          Highlight <Mark>any words</Mark> in a sentence, or show a shortcut: <Kbd>Ctrl K</Kbd>
        </p>
      </Shot>

      <Shot name="prose">
        <Prose dropcap>
          <p>
            Long-form text gets a serif font, comfortable line lengths and room to breathe. It styles{" "}
            <a href="#prose">links</a>, <strong>bold text</strong> and <code>inline code</code>.
          </p>
          <h2>Headings and lists</h2>
          <ul>
            <li>Everything inside is plain HTML</li>
            <li>So the output of MDX works as it is</li>
          </ul>
          <blockquote>Quotes stand out from the text around them.</blockquote>
        </Prose>
      </Shot>

      <Shot name="code-block">
        <CodeBlock>
          <span className="tx-code__comment"># deploy the site</span>
          {"\n"}
          <span className="tx-code__key">name</span>: <span className="tx-code__string">notes</span>
        </CodeBlock>
      </Shot>

      <Shot name="buttons">
        <ButtonRow>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Disabled</Button>
          <Button size="sm" variant="secondary">
            <DownloadIcon /> Small
          </Button>
        </ButtonRow>
      </Shot>

      <Shot name="icon-buttons" open="hover" className="h-[130px] pl-20">
        <ButtonRow>
          <span data-target>
            <IconButton label="Copy link" shortcut="Ctrl C">
              <LinkIcon />
            </IconButton>
          </span>
          <IconButton label="Select" pressed>
            <CursorIcon />
          </IconButton>
          <IconButton label="Delete" size="sm">
            <TrashIcon />
          </IconButton>
          <ThemeToggle />
        </ButtonRow>
      </Shot>

      <Shot name="cards">
        <div className="grid grid-cols-2 gap-6">
          <Card>
            <CardTitle>A plain card</CardTitle>
            <CardBody>Groups things that belong together.</CardBody>
          </Card>
          <LinkCard href="#cards">
            <CardTitle>A link card</CardTitle>
            <CardBody>The whole card is a link and lifts on hover.</CardBody>
            <CardCta>Open →</CardCta>
          </LinkCard>
        </div>
      </Shot>

      <Shot name="card-grid">
        <CardGrid className="!grid-cols-3">
          {[
            ["/notes", "Notes", "Write-ups about things I build.", "live", "mdx"],
            ["/gen", "Gen", "A keyboard layout generator.", "beta", "keyboards"],
            ["/collect", "Collect", "A small data collection app.", "archived", "forms"],
          ].map(([path, title, body, status, tag]) => (
            <LinkCard key={path} href="#card-grid">
              <CardTop>
                <CardMeta>{path}</CardMeta>
                <Badge>{status}</Badge>
              </CardTop>
              <CardTitle>{title}</CardTitle>
              <CardBody>{body}</CardBody>
              <Tags>
                <Tag>{tag}</Tag>
              </Tags>
              <CardCta>Open →</CardCta>
            </LinkCard>
          ))}
        </CardGrid>
      </Shot>

      <Shot name="badges">
        <div className="flex flex-wrap items-center gap-6">
          <Badges>
            <Badge>neutral</Badge>
            <Badge tone="accent">accent</Badge>
            <Badge tone="success">success</Badge>
            <Badge tone="warning">warning</Badge>
            <Badge tone="danger">danger</Badge>
          </Badges>
          <Tags>
            <Tag>homelab</Tag>
            <Tag>linux</Tag>
          </Tags>
        </div>
      </Shot>

      <Shot name="alerts">
        <div className="grid gap-4">
          <Alert title="Kit released">All sites will redeploy in a few minutes.</Alert>
          <Alert tone="success" title="Deployed">
            The site is live.
          </Alert>
          <Alert tone="warning" title="Almost full">
            You have used 90% of your storage.
          </Alert>
          <Alert tone="danger" title="Build failed">
            There is a type error in app/page.tsx.
          </Alert>
        </div>
      </Shot>

      <Shot name="form">
        <Form className="max-w-[440px]">
          <Field label="Name" hint="Shown on your profile">
            <Input placeholder="Your name" />
          </Field>
          <Field label="Width">
            <Input defaultValue="19.05" suffix="mm" />
          </Field>
          <Field label="Status">
            <Select defaultValue="live">
              <option value="live">Live</option>
              <option value="beta">Beta</option>
            </Select>
          </Field>
          <Field label="Message">
            <Textarea rows={3} defaultValue="Hello!" />
          </Field>
          <Checkbox label="Send me a copy" defaultChecked />
          <Radio name="plan" label="Weekly" defaultChecked />
          <Radio name="plan" label="Monthly" />
          <Switch label="Dark mode" defaultChecked />
          <ButtonRow>
            <Button type="submit">Send</Button>
          </ButtonRow>
        </Form>
      </Shot>

      <Shot name="toggle-group">
        <ToggleGroup type="single" defaultValue="week" aria-label="Time range">
          <ToggleGroupItem value="day">Day</ToggleGroupItem>
          <ToggleGroupItem value="week">Week</ToggleGroupItem>
          <ToggleGroupItem value="month">Month</ToggleGroupItem>
        </ToggleGroup>
      </Shot>

      <Shot name="tabs">
        <Tabs defaultValue="preview">
          <TabsList>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="config">Config</TabsTrigger>
            <TabsTrigger value="log">Log</TabsTrigger>
          </TabsList>
          <TabsContent value="preview">The preview goes here.</TabsContent>
        </Tabs>
      </Shot>

      <Shot name="table">
        <Table>
          <thead>
            <tr>
              <th>Page</th>
              <th>Status</th>
              <th>Views</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>/notes/</code>
              </td>
              <td>
                <Badge tone="success">live</Badge>
              </td>
              <td>273</td>
            </tr>
            <tr>
              <td>
                <code>/gen/</code>
              </td>
              <td>
                <Badge tone="warning">beta</Badge>
              </td>
              <td>130</td>
            </tr>
          </tbody>
        </Table>
      </Shot>

      <Shot name="dialog" open="click" className="h-[340px]">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="danger" data-target>
              Delete
            </Button>
          </DialogTrigger>
          <DialogContent title="Delete this layout?" description="This can't be undone.">
            <ButtonRow>
              <DialogClose asChild>
                <Button variant="danger">Delete</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="secondary">Cancel</Button>
              </DialogClose>
            </ButtonRow>
          </DialogContent>
        </Dialog>
      </Shot>

      <Shot name="dropdown-menu" open="click" className="h-[360px]">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" data-target>
              Options <ChevronDownIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-72">
            <DropdownMenuLabel>Layout</DropdownMenuLabel>
            <DropdownMenuItem icon={<CopyIcon />} shortcut="Ctrl D">
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem icon={<DownloadIcon />} description="SVG or DXF">
              Export…
            </DropdownMenuItem>
            <DropdownMenuCheckboxItem checked>Show grid</DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<TrashIcon />} tone="danger">
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Shot>

      <Shot name="context-menu" open="contextmenu" className="h-[270px]">
        <ContextMenu>
          <ContextMenuTrigger asChild>
            <div
              data-target
              className="grid h-full place-items-center border-[2.5px] border-dashed border-border pr-80 text-text-muted"
            >
              Right-click here
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent className="w-60">
            <ContextMenuItem icon={<CopyIcon />} shortcut="Ctrl D">
              Duplicate
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem icon={<TrashIcon />} shortcut="Del" tone="danger">
              Delete
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </Shot>

      <Shot name="tooltip" open="hover" className="h-[130px] pt-16 pl-20">
        <Tooltip content="Copies a share link">
          <Button variant="secondary" data-target>
            Share
          </Button>
        </Tooltip>
      </Shot>

      <Shot name="toolbar">
        <Toolbar aria-label="Edit" className="border-[2.5px] border-border">
          <ToolbarButton asChild>
            <IconButton label="Select" pressed>
              <CursorIcon />
            </IconButton>
          </ToolbarButton>
          <ToolbarButton asChild>
            <IconButton label="Pan">
              <HandIcon />
            </IconButton>
          </ToolbarButton>
          <ToolbarSeparator />
          <ToolbarButton asChild>
            <IconButton label="Undo">
              <UndoIcon />
            </IconButton>
          </ToolbarButton>
          <ToolbarButton asChild>
            <IconButton label="Redo">
              <RedoIcon />
            </IconButton>
          </ToolbarButton>
          <Spacer />
          <ToolbarButton variant="primary">
            <DownloadIcon /> Export
          </ToolbarButton>
        </Toolbar>
      </Shot>

      <Shot name="tree-list">
        <div className="max-w-[380px]">
          <TreeList
            aria-label="Shapes"
            items={layers}
            selected={layer}
            onSelect={setLayer}
            onMove={(id, index) => setLayers((current) => moveTreeItem(current, id, index))}
          />
        </div>
      </Shot>

      <Shot name="icons">
        <div className="grid grid-cols-4 gap-3">
          {Object.entries(ICONS).map(([name, Icon]) => (
            <div key={name} className="flex items-center gap-2 font-mono text-[11px]">
              <Icon className="size-6" />
              {name}
            </div>
          ))}
        </div>
      </Shot>
    </main>
  );
}
