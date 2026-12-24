# Components

Everything the kit offers for building pages. Look here before writing your own: if something reusable is
missing, add it to the kit instead of the site.

Every component is imported from the same place:

```tsx
import { Button, Card, Field } from "@toyonix/web-kit/react";
```

The examples leave that line out. Components also accept the usual HTML attributes of their element, such as
`className`, `id` and `onClick`.

- **Pages:** [AppShell](#appshell) · [Layout](#layout) · [Text](#text) · [Prose](#prose) ·
  [Table of contents](#table-of-contents) · [Code block](#code-block)
- **Actions:** [Buttons](#buttons) · [Icon buttons](#icon-buttons) · [Links to other apps](#links-to-other-apps)
- **Content:** [Cards](#cards) · [Card grid](#card-grid) · [Badges and tags](#badges-and-tags) ·
  [Alerts](#alerts) · [Table](#table)
- **Input:** [Forms](#forms) · [Toggle group](#toggle-group) · [Tabs](#tabs)
- **Overlays:** [Dialog](#dialog) · [Dropdown menu](#dropdown-menu) · [Context menu](#context-menu) ·
  [Tooltip](#tooltip)
- **Editors and tools:** [Workspace](#workspace) · [Toolbar](#toolbar) · [Tree list](#tree-list) ·
  [Canvas](#canvas)
- **Style:** [Colors](#colors) · [Icons](#icons) · [Theme](#theme) · [Without React](#without-react)
- **Also:** [Counting clicks](#counting-clicks) · [Changing this guide](#changing-this-guide)

## Pages

### AppShell

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/app-shell-dark.png">
  <img src="images/app-shell-light.png" alt="The shared header: logo, links to the apps, and the theme button" width="760">
</picture>

The header, main area and footer every site shares. It goes in `app/layout.tsx` once, and `ThemeScript` goes
in the `<head>`, so the right theme shows from the first moment.

```tsx
<html lang="en" suppressHydrationWarning>
  <head>
    <ThemeScript />
  </head>
  <body>
    <AppShell registry={await getRegistrySnapshot()} nav={<Link href="/tags/">Tags</Link>}>
      {children}
    </AppShell>
  </body>
</html>
```

| Option     | What it does                                                                                 |
| ---------- | -------------------------------------------------------------------------------------------- |
| `registry` | The list of apps for the header, from `getRegistrySnapshot()` in `@toyonix/web-kit/registry` |
| `nav`      | This site's own links, in a second bar under the header                                      |
| `footer`   | Replaces the default footer text                                                             |
| `appTitle` | This site's name in the header, until the registry lists it                                  |
| `appNav`   | `false` keeps this site out of the header                                                    |
| `layout`   | `"app"` fills the window for editors, see [Workspace](#workspace)                            |
| `header`   | `false` hides the shared header                                                              |

`useRegistry(snapshot)` gives your own components the same list of apps, refreshed in the browser.

### Layout

| Component   | Use it for                                                     |
| ----------- | -------------------------------------------------------------- |
| `Container` | Centering the page's content at the shared width               |
| `Section`   | A part of the page, with space above and below                 |
| `Stack`     | Things under each other, evenly spaced                         |
| `Row`       | Things next to each other, wrapping when they don't fit        |
| `Spacer`    | Pushing what follows to the far end of a toolbar or status bar |

```tsx
<Container>
  <Section>
    <SectionLabel>Projects</SectionLabel>
    <Stack>…</Stack>
  </Section>
</Container>
```

### Text

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/text-dark.png">
  <img src="images/text-light.png" alt="A large headline with a highlighted phrase, an introduction, and a tilted section label" width="760">
</picture>

```tsx
<Eyebrow>Engineer · keyboards · web</Eyebrow>
<Display>
  I build <em>small things</em>
</Display>
<Lead>A short introduction under the headline.</Lead>
<SectionLabel>Projects</SectionLabel>
<p>
  Highlight <Mark>any words</Mark>, or show a shortcut: <Kbd>Ctrl K</Kbd>
</p>
```

`Display` is an `h1` and `SectionLabel` an `h2`. Change that with `as`, for example `<Display as="h2">`. Words
in `<em>` inside `Display` get the marker highlight.

### Prose

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/prose-dark.png">
  <img src="images/prose-light.png" alt="An article with a large first letter, a heading, a list and a quote" width="760">
</picture>

Wrap articles and MDX in it. Everything inside is plain HTML.

```tsx
<Prose dropcap>
  <p>Long-form text…</p>
  <h2>Headings and lists</h2>
</Prose>
```

`dropcap` enlarges the first letter. `as` changes the element from `article` to `div` or `section`.

### Table of contents

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/table-of-contents-dark.png">
  <img src="images/table-of-contents-light.png" alt="An article with a list of its sections beside it" width="760">
</picture>

For long articles. The list stays in view on wide screens and becomes a floating button on phones. Put it
next to the article, inside `tx-with-toc`:

```tsx
<div className="tx-with-toc">
  <Prose>…</Prose>
  <TableOfContents items={[{ id: "setup", text: "Setup", depth: 2 }]} />
</div>
```

Each `id` must match a heading's `id`. `depth` is 2 or 3. With fewer than 3 items it shows nothing; change
that with `minItems`.

### Code block

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/code-block-dark.png">
  <img src="images/code-block-light.png" alt="A dark block of code with colored parts" width="760">
</picture>

```tsx
<CodeBlock>npm run dev</CodeBlock>
```

For colors, wrap parts in `<span>`s with the classes `tx-code__comment`, `tx-code__key` and
`tx-code__string`. To edit code, use CodeMirror with `toyonixTheme` from `@toyonix/web-kit/codemirror`.

## Actions

### Buttons

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/buttons-dark.png">
  <img src="images/buttons-light.png" alt="Primary, secondary, ghost, danger, disabled and small buttons" width="760">
</picture>

```tsx
<ButtonRow>
  <Button onClick={save}>Save</Button>
  <Button variant="secondary">Cancel</Button>
  <LinkButton href="https://github.com/ToYoNiX">GitHub ↗</LinkButton>
  <Button asChild>
    <Link href="/notes/">Read my notes</Link>
  </Button>
</ButtonRow>
```

| Option    | Values                                              |
| --------- | --------------------------------------------------- |
| `variant` | `primary` (default), `secondary`, `ghost`, `danger` |
| `size`    | `md` (default), `sm`                                |
| `asChild` | Gives the button's look to the element inside       |

- Use one primary button per group, for the main action.
- `Button` does something, and `LinkButton` goes to another site or file.
- For pages of the same site, use `Button asChild` around `next/link`.
- In a form, the button that sends it needs `type="submit"`.

### Icon buttons

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/icon-buttons-dark.png">
  <img src="images/icon-buttons-light.png" alt="Square buttons with icons, one showing its tooltip" width="760">
</picture>

```tsx
<IconButton label="Copy link" shortcut="Ctrl C" onClick={copy}>
  <LinkIcon />
</IconButton>
```

`label` is required: it's the tooltip, and what screen readers say. `pressed` makes it an on/off button, and
`size="sm"` fits tight spots. `shortcut` is only shown; your app has to handle the key.

`ThemeToggle` is the ready-made button for light and dark. `AppShell` already includes it.

### Links to other apps

```tsx
<AppLink app="notes" path="/tags/homelab/">
  My homelab notes
</AppLink>
```

Links to another toyonix site always use `AppLink`, never `next/link`. Without `path`, it goes to that site's
home page.

## Content

### Cards

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/cards-dark.png">
  <img src="images/cards-light.png" alt="A plain card and a link card" width="760">
</picture>

```tsx
<Card>
  <CardTitle>A plain card</CardTitle>
  <CardBody>Groups things that belong together.</CardBody>
</Card>

<LinkCard href="https://example.com">
  <CardTitle>A link card</CardTitle>
  <CardCta>Open →</CardCta>
</LinkCard>
```

For a card that opens a page of the same site, use `<Card asChild>` around `next/link`. `CardTitle` is an
`h3`; change it with `as`.

### Card grid

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/card-grid-dark.png">
  <img src="images/card-grid-light.png" alt="Three tilted cards in yellow, pink and blue" width="760">
</picture>

Colors and tilts its cards by itself, for a page's highlights such as projects.

```tsx
<CardGrid>
  <LinkCard href="/gen/">
    <CardTop>
      <CardMeta>/gen</CardMeta>
      <Badge>beta</Badge>
    </CardTop>
    <CardTitle>Gen</CardTitle>
    <CardBody>A keyboard layout generator.</CardBody>
    <CardCta>Open →</CardCta>
  </LinkCard>
</CardGrid>
```

### Badges and tags

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/badges-dark.png">
  <img src="images/badges-light.png" alt="Badges in five colors, and two tags" width="760">
</picture>

A badge shows a state. A tag names a topic.

```tsx
<Badges>
  <Badge tone="success">live</Badge>
  <Badge tone="warning">beta</Badge>
</Badges>
<Tags>
  <Tag>homelab</Tag>
</Tags>
```

`tone` is `neutral` (default), `accent`, `success`, `warning` or `danger`.

### Alerts

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/alerts-dark.png">
  <img src="images/alerts-light.png" alt="Messages for information, success, a warning and an error" width="760">
</picture>

```tsx
<Alert tone="danger" title="Build failed">
  There is a type error in app/page.tsx.
</Alert>
```

`tone` is `info` (default), `success`, `warning` or `danger`. Screen readers announce warnings and errors
right away.

### Table

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/table-dark.png">
  <img src="images/table-light.png" alt="A table with a border and a header row" width="760">
</picture>

```tsx
<Table>
  <thead>
    <tr>
      <th>Page</th>
      <th>Views</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>/notes/</td>
      <td>273</td>
    </tr>
  </tbody>
</Table>
```

Normal table elements go inside. It scrolls sideways if it's too wide for the screen.

## Input

### Forms

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/form-dark.png">
  <img src="images/form-light.png" alt="A form with text fields, a list of options, checkboxes and a switch" width="760">
</picture>

```tsx
<Form onSubmit={send}>
  <Field label="Name" hint="Shown on your profile">
    <Input name="name" required />
  </Field>
  <Field label="Width">
    <Input name="width" suffix="mm" />
  </Field>
  <Field label="Status">
    <Select name="status">
      <option value="live">Live</option>
    </Select>
  </Field>
  <Field label="Message">
    <Textarea name="message" rows={3} />
  </Field>
  <Checkbox name="copy" label="Send me a copy" />
  <Radio name="plan" value="weekly" label="Weekly" />
  <Switch name="dark" label="Dark mode" />
  <Button type="submit">Send</Button>
</Form>
```

- `Field` connects the label to its input, so you don't need an `id`.
- `suffix` shows a unit inside an `Input`.
- `Checkbox`, `Radio` and `Switch` have their own `label` and don't need a `Field`.
- Put `className="tx-compact"` on a container to make the controls inside it smaller.

### Toggle group

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/toggle-group-dark.png">
  <img src="images/toggle-group-light.png" alt="Three joined buttons with one selected" width="760">
</picture>

Joined buttons for choosing between a few options.

```tsx
<ToggleGroup
  type="single"
  value={range}
  onValueChange={(value) => value && setRange(value)}
  aria-label="Time range"
>
  <ToggleGroupItem value="day">Day</ToggleGroupItem>
  <ToggleGroupItem value="week">Week</ToggleGroupItem>
</ToggleGroup>
```

Clicking the selected option again clears it. The `value &&` above prevents that. `type="multiple"` lets
several be on.

### Tabs

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/tabs-dark.png">
  <img src="images/tabs-light.png" alt="Three tabs with the first one open" width="760">
</picture>

```tsx
<Tabs defaultValue="preview">
  <TabsList>
    <TabsTrigger value="preview">Preview</TabsTrigger>
    <TabsTrigger value="config">Config</TabsTrigger>
  </TabsList>
  <TabsContent value="preview">…</TabsContent>
  <TabsContent value="config">…</TabsContent>
</Tabs>
```

## Overlays

They close with Escape or a click outside, and work with the keyboard.

### Dialog

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/dialog-dark.png">
  <img src="images/dialog-light.png" alt="A window asking to confirm a deletion" width="760">
</picture>

```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button variant="danger">Delete</Button>
  </DialogTrigger>
  <DialogContent title="Delete this layout?" description="This can't be undone.">
    <ButtonRow>
      <DialogClose asChild>
        <Button variant="danger" onClick={remove}>
          Delete
        </Button>
      </DialogClose>
      <DialogClose asChild>
        <Button variant="secondary">Cancel</Button>
      </DialogClose>
    </ButtonRow>
  </DialogContent>
</Dialog>
```

`title` is required. `hideClose` removes the × button. To open it from code, use `open` and `onOpenChange` on
`Dialog`.

### Dropdown menu

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/dropdown-menu-dark.png">
  <img src="images/dropdown-menu-light.png" alt="An open menu with icons, a shortcut, a description and a check mark" width="760">
</picture>

```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="secondary">Options</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>Layout</DropdownMenuLabel>
    <DropdownMenuItem icon={<CopyIcon />} shortcut="Ctrl D" onSelect={duplicate}>
      Duplicate
    </DropdownMenuItem>
    <DropdownMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
      Show grid
    </DropdownMenuCheckboxItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem tone="danger" onSelect={remove}>
      Delete
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

Items can have an `icon`, a `description` under the label, a `shortcut`, and `tone="danger"`.

- **One choice out of several:** `DropdownMenuRadioItem`s in a `DropdownMenuRadioGroup`.
- **A menu inside the menu:** `DropdownMenuSubTrigger` and `DropdownMenuSubContent` in a `DropdownMenuSub`.
- **Items that belong together:** wrap them in a `DropdownMenuGroup`.

### Context menu

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/context-menu-dark.png">
  <img src="images/context-menu-light.png" alt="A menu opened with a right-click" width="760">
</picture>

The same menu, opened with a right-click, or a long press on touch screens.

```tsx
<ContextMenu>
  <ContextMenuTrigger asChild>
    <div>Right-click here</div>
  </ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem onSelect={duplicate}>Duplicate</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

It has the same parts as the dropdown menu: `ContextMenuLabel`, `ContextMenuSeparator`, `ContextMenuGroup`,
`ContextMenuCheckboxItem`, `ContextMenuRadioGroup`, `ContextMenuRadioItem`, `ContextMenuSub`,
`ContextMenuSubTrigger` and `ContextMenuSubContent`.

Many people never try a right-click, so offer the same actions somewhere visible too.

### Tooltip

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/tooltip-dark.png">
  <img src="images/tooltip-light.png" alt="A small label above a button" width="760">
</picture>

```tsx
<Tooltip content="Copies a share link">
  <Button variant="secondary">Share</Button>
</Tooltip>
```

`side` is `top` (default), `right`, `bottom` or `left`. Touch screens don't show tooltips, so don't put
anything essential in one. `IconButton` already has its own.

## Editors and tools

For pages that fill the window, like an editor. The
[package README](../packages/web-kit/README.md#tool-pages) explains them in more detail.

### Workspace

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/workspace-dark.png">
  <img src="images/workspace-light.png" alt="An editor with a toolbar, a code panel, a drawing area and a controls panel" width="760">
</picture>

Give the page its own layout with `<AppShell layout="app">`, then:

```tsx
<Workspace>
  <Toolbar aria-label="Project">…</Toolbar>
  <WorkspaceBody>
    <SidePanel side="left" title="Config" resizable>
      …
    </SidePanel>
    <WorkspaceMain>…</WorkspaceMain>
  </WorkspaceBody>
  <StatusBar>…</StatusBar>
</Workspace>
```

`SidePanel` closes to a thin tab. Useful options: `width`, `resizable`, `onWidthChange`, `open` and
`onOpenChange`, `defaultOpen`, and `actions` for extra buttons in its header.

### Toolbar

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/toolbar-dark.png">
  <img src="images/toolbar-light.png" alt="A row of icon buttons with an export button at the end" width="760">
</picture>

```tsx
<Toolbar aria-label="Edit">
  <ToolbarButton asChild>
    <IconButton label="Undo" shortcut="Ctrl Z">
      <UndoIcon />
    </IconButton>
  </ToolbarButton>
  <ToolbarSeparator />
  <Spacer />
  <ToolbarButton variant="primary">Export</ToolbarButton>
</Toolbar>
```

Wrap every control in a `ToolbarButton`, so the arrow keys can move between them.

### Tree list

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/tree-list-dark.png">
  <img src="images/tree-list-light.png" alt="Rows of shapes, some nested, with one selected" width="760">
</picture>

Rows that can be nested, selected and reordered, such as layers.

```tsx
<TreeList
  aria-label="Shapes"
  items={[
    { id: "plate", label: "plate" },
    { id: "holes", label: "holes", depth: 1, meta: "circle ×5" },
  ]}
  selected={selected}
  onSelect={setSelected}
  onMove={(id, index) => setItems((items) => moveTreeItem(items, id, index))}
/>
```

Without `onMove`, rows can't be reordered.

### Canvas

A drawing area with a grid, panning and zooming. You can see it in the middle of the
[workspace](#workspace) picture. Your app draws the shapes as SVG:

```tsx
<Canvas aria-label="Drawing" bounds={{ x: 0, y: 0, width: 140, height: 120 }}>
  <rect className="tx-canvas__ink" x={10} y={10} width={50} height={30} />
</Canvas>
```

- `CanvasResizeHandle` and `CanvasCornerHandle` are handles to drag, and `CanvasLabel` is a small label. They
  stay the same size at any zoom.
- `useCanvasDrag` makes a shape draggable, `useCanvas` reads the current view, and `snapTo` rounds a position
  to the grid.

## Style

### Colors

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/colors-dark.png">
  <img src="images/colors-light.png" alt="The color tokens: backgrounds, text, accents, states and card colors" width="760">
</picture>

Always use these names, never your own color values. They switch between light and dark by themselves.

| Where    | How                                                                  |
| -------- | -------------------------------------------------------------------- |
| Tailwind | `bg-surface`, `text-text-muted`, `text-accent-text`, `border-border` |
| CSS      | `var(--tx-surface)`, `var(--tx-text-muted)`                          |

For pink text use `accent-text`, which is easier to read than `accent`. Tailwind's own colors are removed.

The fonts are `font-serif` for headings, `font-sans` for text and `font-mono` for code.

### Icons

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/icons-dark.png">
  <img src="images/icons-light.png" alt="All icons with their names" width="760">
</picture>

```tsx
<Button size="sm">
  <DownloadIcon /> Export
</Button>
```

Screen readers skip icons, so a button with only an icon needs a label. `IconButton` makes sure of that.

All of them: `CheckIcon`, `ChevronDownIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, `ChevronUpIcon`, `CircleIcon`, `CloseIcon`, `CopyIcon`, `CornerIcon`, `CursorIcon`, `DownloadIcon`, `ExternalLinkIcon`, `EyeIcon`, `EyeOffIcon`, `FitIcon`, `GridIcon`, `HandIcon`, `LayersIcon`, `LinkIcon`, `MagnetIcon`, `MenuIcon`, `MinusIcon`, `MoreIcon`, `MoveIcon`, `PanelLeftIcon`, `PanelRightIcon`, `PathIcon`, `PillIcon`, `PlusIcon`, `PolygonIcon`, `RectangleIcon`, `RedoIcon`, `RotateIcon`, `RoundedRectangleIcon`, `SearchIcon`, `TrashIcon`, `UndoIcon`, `UploadIcon`, `ZoomInIcon`, `ZoomOutIcon`.

### Theme

```tsx
const { resolved, preference, setPreference, toggle } = useTheme();
```

`resolved` is what's shown, `light` or `dark`. `preference` can also be `system`. The choice is shared by all
toyonix sites. Most pages don't need this: the colors switch by themselves.

### Without React

The components' look is plain CSS, so it works in any HTML page. Each component has a class, such as
`tx-btn` or `tx-card`:

```html
<link rel="stylesheet" href="/kit/index.css" /> <button class="tx-btn tx-btn--primary">Save</button>
```

Import it as `@toyonix/web-kit/css`, or copy the package's `dist/css` folder to your site.
[web-metrics](https://github.com/ToYoNiX/web-metrics) does it that way. What needs JavaScript, such as menus
and dialogs, you'd have to build yourself.

To join class names in your own React components, use `cx("tx-card", isOpen && "is-open")`.

## Counting clicks

`AppShell` already counts page views. To count clicks on a link or button too, give it a name:

```tsx
<LinkButton href="/cv.pdf" data-metric="cv">
  Download CV
</LinkButton>
```

A name has up to 32 lowercase letters, digits and dashes. The numbers are in the
[web-metrics](https://github.com/ToYoNiX/web-metrics) dashboard. Nothing is counted on localhost.

## Changing this guide

The pictures come from `apps/showcase/app/components/page.tsx`. After changing how a component looks, take
them again:

```sh
npm run screenshots
```

It uses the Firefox installed on your computer. For a new component, add a `<Shot>` to that page and a section
here. `npm test` fails if a component or a picture is missing.
