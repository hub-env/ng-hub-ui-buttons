# ng-hub-ui-buttons Changelog

## [22.21.0] - 2026-12-28

No breaking changes.

### Added

- **Application-wide default colour.** `provideHubButtons({ color })` sets the accent that `hubButton` / `hub-button`, `hub-fab` and `hub-speed-dial` use when they carry no `color`. A `color` on the button still wins, and without the provider the default stays `primary`. It applies to every variant. Also exported: `HUB_BUTTONS_CONFIG`, `HUB_BUTTONS_DEFAULTS` and the `HubButtonsConfig` type.

## [22.20.1] - 2026-12-27

No breaking changes.

### Fixed

- **A solid button keeps its label readable under the pointer and while pressed.** The hovered fill was the emphasis ink, which caps every accent at one lightness, so a light accent (`warning`, `info`, a lime or a coral) put black text on a dark fill at about 3:1, and on a dark theme the fill rose under white text. The fill now moves away from the label, and every shipped accent stays at 4.5:1 or more in both states. Dark accents on a light theme look the same when hovered; the light ones no longer turn olive or brown, and pressed fills are slightly different. `--hub-btn-hover-bg` and `--hub-btn-active-bg` still override it.

## [22.20.0] - 2026-12-21

### Added

- **Hold to confirm on `hubButton` / `hub-button`.** `holdToConfirm` turns the button into a press-and-hold control for dangerous actions such as deleting. While it is pressed the button fills from the inline start edge, and the new `holdConfirmed` output fires only when the hold lasts the whole `holdDuration` (default `1500` ms). The ordinary `click` never fires in this mode, so a `(click)` handler cannot run the action by accident. Releasing, leaving the button or losing focus early cancels and empties the fill. It works with the mouse, touch and the keyboard (hold Space or Enter; key repeat is ignored). `holdLabel` (default `'Hold to confirm'`) is announced as the button's description, and the progress is read out once per quarter through a shared live region, not every frame. Under `prefers-reduced-motion` the fill does not animate but the wait still applies. Tokens `--hub-button-hold-fill` and `--hub-button-hold-fill-opacity`.
- **`hub-actions-cell` actions can ask for a hold.** A button action with `holdToConfirm: true` (and an optional translated `holdLabel`) runs `onSelect` only when the hold completes. Once the actions fold behind the ⋮ trigger, the entry runs on a plain click.

### Fixed

- **`hub-fab` labels follow their fill.** The FAB painted its icon white on every colour, so a warning FAB or a light accent was hard to read. Without a `--hub-sys-color-<type>-on-default` the label now flips between black and white with the fill, the same rule `hubButton` uses. A custom colour through `--hub-fab-accent` gets the same treatment.
- **A folded icon-only button has a name in the `hub-button-bar` menu.** The entry took only the button's text, so a button with an icon and an `aria-label` showed up in the menu without a label. It now falls back to the `aria-label`, then to the `hubTooltip`, and leaves icon glyph text (a ligature name such as `history`) out of the label. The entry's icon drops the `hub-icon__glyph` class `<hub-icon>` adds. A hold-to-confirm button cannot be held from a menu, so its entry is drawn disabled.

## [22.19.0] - 2026-12-21

### Added

- **`hub-actions-cell` can fold a row's actions behind one ⋮ trigger.** When the host's description carries `collapsed: true`, the cell draws a single button with the three dots and a menu: loose buttons become its entries, in their order, and each menu becomes a group after a divider. An entry takes the action's label, or its tooltip when it has none, and `color="danger"` keeps its colour. `moreLabel` names the trigger (default «More actions»), and the optional `placement` says where its menu opens (default `bottom-end`; the paginable table asks for `bottom-start` on its batch bar so the menu stays clear of whatever sits at the start edge). Without `collapsed`, the cell draws every action as before. `ng-hub-ui-paginable` sends it on narrow tables.

## [22.18.1] - 2026-11-20

### Fixed

- **The label of `outline`, `soft`, `ghost` and `link` buttons is readable on dark themes.** Its lightness was capped at a fixed 0.45, which suits a white page and pushed the label into a dark one: on the terminal theme the green label measured about 2.9:1. It now reads the window the theme publishes in `ng-hub-ui-ds` (`--hub-sys-emphasis-lightness-min` / `-max`), the one the outline border already used, so a dark theme lifts it to at least 0.72. Light themes, and apps without ds, keep the 0.45 ceiling.

## [22.18.0] - 2026-11-19

### Added

- **Glass layer.** Under the `ng-hub-ui-ds` glass layer (an ancestor with `data-hub-glass` or `data-theme="glass"`), buttons and the dropdown panel read its values with opaque fallbacks, so nothing changes without the layer. `hub-btn` carries `hub-glass-surface` for every variant except `link`. `outline`, `soft` and `ghost` go translucent, `outline` gets a frosted veil at rest, `solid`, `outline` and `soft` take the gloss, the sheen and the light rim (the rim yields to `:focus-visible`), and `ghost` takes the gloss and sheen on hover. `solid` keeps its fill opaque and buttons never blur. The dropdown panel carries `hub-glass-surface` and takes the tint, sheen, blur and rim.

### Changed

- **`hub-btn-variant-rules` writes `background-color: color-mix(in srgb, <bg> var(--hub-btn-glass-opacity, 100%), transparent)`** at rest, on hover and when active, instead of the `background` shorthand. With `--hub-btn-glass-opacity` unset, the computed colour is identical to before. A consumer rule that relied on the mixin resetting `background-image` should set it itself.

## [22.17.0] - 2026-11-19

### Added

- **`hub-button-bar`.** A row of ordinary `hubButton`s that folds into a `⋮` menu when its parent row is
  narrow. The bar adds no meaning to a button: variant, colour, icon, handlers and links stay as written.
  The first `solid` button is the main one and never folds; every other button folds in the order
  written. A folded button stays in the page, hidden, and its menu entry clicks it, so a `(click)`
  handler, an `href` or a `routerLink` behaves the same from the menu, and a disabled or loading button
  stays inert there. Options of the main button go in an `ng-template hubButtonBarOptions` (a caret
  joined to it while wide, the head of the menu while narrow) and menu-only entries in an
  `ng-template hubButtonBarMenu`. The bar folds by the width of its parent, not the viewport, and the
  change is animated with the Web Animations API, skipped under `prefers-reduced-motion`. Inputs
  `minContentWidth` and `moreLabel`; token `--hub-button-bar-gap`.

## [22.16.1] - 2026-11-05

### Fixed

- **A focused button draws its own ring.** `ng-hub-ui-buttons` had no `:focus-visible` style, so with the
  keyboard, or when a modal focused it on opening, the browser painted its default blue outline on top of
  the button's accent. The ring now comes from `--hub-sys-focus-ring-width` and `--hub-sys-focus-ring-color`,
  as the form fields do.

## [22.16.0] - 2026-11-04

### Changed

- **A medium button is as tall as a form field.** It measured 42 to 43px against a field's 38px,
  so a select and the button that acts on it never lined up. The button now takes the field's own
  arithmetic as a minimum height (one line of text, 0.375rem of padding and a 1px border on each
  side, 38px by default), and its default `--hub-button-padding-y` drops to `0.25rem` so that the
  minimum decides the height. A sum of paddings would have come out a pixel short: the button's
  1.5px border is drawn 1px wide on a standard-density screen. Small, large and extra-large
  buttons keep their sizes. See BREAKING_CHANGES.md.

### Added

- **`--hub-button-min-height` and `--hub-button-line-height`.** The line height used to be
  inherited, so a page with a tighter one gave the button a different height on every screen.

### Fixed

- **The muted-text fallback is the accessible grey.** `hub-dropdown-header` wrote
  `var(--hub-sys-text-muted, #6c757d)`; the value after the comma is now `#6a737b`, the grey
  `ng-hub-ui-ds` moved to because `#6c757d` reads 4.44:1 on the elevated surface. It only paints
  when the design system is not loaded.

## [22.15.2] - 2026-10-05

### Fixed

- **A positioned `hub-fab` no longer jumps when it is hovered.** The hover wrote
  `transform: translateY(-1px)`, which **replaced** the `transform` the centred placements
  (`hub-fab-middle-start`, `hub-fab-middle-end`, `hub-fab-center`, and the `-center` ones)
  use to centre themselves against the viewport — so as soon as the pointer was over the
  button it dropped by half its height. The hover now uses the individual `translate`
  property, which composes with `transform`: the lift stays and the centring holds.

## [22.15.1] - 2026-09-28

### Changed

- **The family list in both READMEs names `ng-hub-ui-spreadsheet`.** The sheet joined the family
  and the other lists had not caught up. Documentation only: no code, types or styles change.

## [22.15.0] - 2026-09-24

### Fixed

- **BREAKING — an outline button is drawn in one ink.** The border was painted with the raw
  accent while the label was already the emphasis ink, so every outline button came out in two
  shades of the same colour. The border now takes the label's ink, which also settles which rule
  governs it: a boundary asks 3:1 and a label asks 4.5:1, and a colour shared by both has to
  satisfy the stricter of the two. It fixes an accessibility failure on the way — measured
  against the white page the shipped `warning` border scored 1.63:1 and `info` 1.96:1, where
  WCAG 1.4.11 asks 3:1.
- **Every outline border changes colour**, not only the two that failed: the label was always
  the darker ink and it is the border that moves to meet it. Against the white page the nine now
  measure `primary` 7.81:1, `secondary` and `neutral` 7.46:1, `success` 6.91:1, `danger` 7.77:1,
  `warning` 7.45:1, `info` 6.62:1, `dark` 15.43:1. **The label itself does not move**, in any
  accent, and neither does the solid button's fill or any other appearance.
- **`light` is the exception, and keeps a light outline.** Steered into the same window it
  becomes a mid grey, and `neutral` is already a mid grey — the two ended up 32 apart in RGB,
  the same button twice, one of the nine accents gone. `light` is a surface colour, made for a
  dark header, so in the outline appearance it keeps a faint mark at **2.08:1**, 163 apart from
  `neutral`. It is not readable on a light page and it is not meant to be used on one. Only the
  outline appearance is scoped this way: `soft`, `ghost` and `link` paint their label on a light
  fill of their own, where a pale ink would be a bug rather than a statement of intent.

### Added

- A suite that resolves the outline ink out of the compiled stylesheet — as a browser would —
  and checks three things: that border and label are the same colour in every accent, resting
  and hovered; that the eight boundary accents clear 3:1; and that `light` stays both visible
  and far enough from `neutral` to be told apart.
- Two holes in that resolver, found by the colour it reported for a button nobody was painting.
  It read only the shared token block, so a rule an accent writes for itself was invisible; and
  it split declarations without stripping comments, which Sass keeps in its output, so the
  token behind a comment went missing. Either one turns a contrast test green over a colour the
  browser never renders.

## [22.14.0] - 2026-09-23

### Fixed

- **A dropdown panel that does not fit where it was asked to go now flips instead of being drawn
  off-screen.** The directive handed the overlay a single candidate position, so "the first
  position that fits" had nothing to fall back on and the panel was placed outside the viewport
  anyway. It now hands the whole chain: the requested placement first — still used whenever it
  fits, so nothing moves that did not have to — then the same panel reflected across the edge it
  would have overflowed. Both axes flip, `bottom` to `top` and `end` to `start`, and the inline
  ones are logical, so an RTL trigger flips towards the edge it actually has room on. A per-row
  menu at the bottom of a table no longer needs the consuming application to measure the button
  and ask for `top-end` itself.

### Changed

- **An open panel no longer closes when the page scrolls: it follows its trigger.** Closing was
  how the panel used to stay aligned, from before the overlay could re-anchor one. It can, so the
  panel now re-applies its position on scroll, on a window resize and whenever the trigger's own
  box moves — and re-decides, each time, whether it still fits where it is. See
  `BREAKING_CHANGES.md`.

## [22.13.0] - 2026-09-23

### Changed

- **BREAKING — the Angular floor rises from `17.2.0` to `17.3.0`.** The old range was
  measured from the source alone, and its published `.d.ts` names `InputSignalWithTransform` or `OutputEmitterRef`, which Angular did not ship until 17.3. An application below the new floor could install this
  package and then fail to build, with an error that pointed at Angular rather than here; it now
  gets the peer warning it should always have had. Nothing that worked stops working. See
  `BREAKING_CHANGES.md`.
- **The floor is proved by running it now, not only derived.** `npm run floors:matrix` builds a real
  project pinned to the oldest Angular this package claims, installs it there, typechecks the
  published types against that version's `@angular/*` and runs that version's linker over the
  compiled output. It is what found this.

## [22.12.4] - 2026-09-23

### Changed

- **The Angular peer range now says what the code needs, not a number somebody picked.** It asked
  for `>=21.0.0`, which nothing in this package justified. The newest Angular API the source uses is
  model(), which shipped in 17.2, and the partial-Ivy output the Angular linker checks carries no
  marker above it. The range is `>=17.2.0`, so applications on those versions can install this
  library instead of being turned away by a range that was never measured.
- **The floor is derived and checked from now on.** `npm run peers:floors` works it out from three
  things that can be verified — the Angular APIs the source calls, the `minVersion` markers in the
  compiled output, and the Angular types that reach the published `.d.ts` — and CI fails when a
  declaration drifts away from it again.

## [22.12.3] - 2026-09-21

### Fixed

- **`hub-fab` no longer throws during server rendering.** With `collapseOnScroll` set, `ngOnInit`
  subscribed to `window` without asking what platform it was on, so a server render died on the
  missing global. The subscription is now skipped outside the browser, as the dropdown directive
  and the speed dial already did; the collapsed state is presentational and there is nothing to
  scroll on the server.

## [22.12.2] - 2026-09-20

### Changed

- The npm keywords name what the package ships — `buttons`, `floating-action-button`,
  `dropdown-menu`, `menu` — and the properties a reader filters on: `standalone`, `zoneless`,
  `rtl`. Metadata only: no code, types or styles change.

## [22.12.1] - 2026-09-16

### Changed

- The repository moved to the `hub-env` organization. Issues for every Hub UI package are now
  gathered in [hub-env/hub-ui](https://github.com/hub-env/hub-ui/issues), and the `repository`, `bugs`
  and README links point at the new addresses. GitHub redirects the old ones.

## [22.12.0] - 2026-09-08

### Fixed

- **The label of an outline, soft, ghost or link button was illegible on a pale accent.**
  `--hub-btn-accent-emphasis` was `color-mix(accent 80%, ink)`, the same derivation
  `ng-hub-ui-ds` used and the same defect: an outline button in the default warning
  measured **2.5:1** against the page, a link button in the default info **2.9:1**. The
  slot now caps the accent's luminosity — `oklch(from var(--hub-btn-accent) min(l, .45) c
h)` — so a dark accent is untouched and a light one becomes legible without losing its
  hue. Matches `ng-hub-ui-ds` 22.11.0.

## [22.11.2] - 2026-09-08

### Changed

- **`<hub-fab>` says why it stays outside style encapsulation**, which `CODING_RULES.md` now
  requires of every component that does. Nothing about the component changes; the two reasons were
  already load-bearing and were nowhere a reviewer could read them. The first is that the
  stylesheet is a public contract: `hub-fab-color($type)` is exported from
  `ng-hub-ui-buttons/styles` so a consumer can register their own accent, it emits a plain
  `.hub-fab-<type>` rule from their sheet, and the six built-in colours are generated by that very
  mixin from this one — scope this side and a consumer's variants stop being interchangeable with
  the built-ins, because `:host(.hub-fab-primary)` out-specifies everything they register. The
  second is that the same rules dress an element in another component's view: `<hub-speed-dial>`
  renders its trigger as `<button class="hub-fab …">` inside its own template, which a scoped rule
  could never reach. Both are now pinned by tests, so the exception fails the day it stops being
  true rather than quietly outliving its reason.

### Added

- **`ng-hub-ui-ds` is declared as an optional peer dependency** (`>=22.0.0`). Every colour, radius
  and spacing default in this library resolves through the `--hub-sys-*` / `--hub-ref-*` ladder, and
  the manifest said nothing about it — so a consumer reading the package on npm could not tell that
  installing the token package is what gives the buttons the family palette and its dark mode. It
  stays optional: each token carries a literal fallback.

## [22.11.1] - 2026-09-06

### Added

- **`FUNCTIONALITIES.md`**, the coverage table the rest of the family ships: what the library
  does, family by family, and which of it a live example actually demonstrates. Until now the
  only such checklist lived in the documentation site, where a consumer reading the package on
  npm never sees it.

### Changed

- Comments that had fallen behind the code now match it: `icon` on `hub-dropdown-item` and
  `hub-speed-dial-item` is a CSS class, not a character or a ligature, and the SCSS headers
  write the current `hub-button, [hubButton]` selector instead of the pre-22.2.0 spelling.

- **`[hubDropdown]` no longer promises a backdrop it never had.** The README and the
  documentation site listed "backdrop close" among the ways the panel closes, which sent
  anyone counting on a dimmed, click-blocking layer behind an open menu looking for a
  variable to tint. There is none: the overlay is created without `hasBackdrop`, so no such
  element is ever built and the `onBackdropClick` callback the directive registered could
  never fire. What closes the panel on an outside click is a document-level listener, and
  that is what the documentation now says. The dead registration is gone.

### Fixed

- **`<hub-fab>` actually emits `fabClick`.** The output was declared and documented but
  nothing ever emitted it, so the one event the component offers never fired and the only
  way to react to a FAB was to bind `(click)` on it — the very thing the output exists to
  spare you. Pressing the FAB now emits it once, and never while `disabled`, which is
  re-checked in code because `pointer-events: none` does not stop a programmatic click.

- **`@use 'ng-hub-ui-buttons/styles'` resolves.** The stylesheets have always shipped in
  the package, but the manifest declared no subpath for them, so tooling that honours the
  `exports` map could not reach the mixin API the README teaches; the workaround was to
  reach into `node_modules` by physical path.

- **`<hub-fab>` is reachable without a pointer.** The FAB is a custom tag with projected
  content, so nothing about it was a control: no `role`, no place in the tab order, no
  keyboard activation, and `disabled` said so only in CSS. Screen-reader users met an
  unannounced blob and keyboard users could not reach it at all. It now advertises
  `role="button"`, carries `tabindex="0"` (`-1` while disabled, alongside
  `aria-disabled="true"`) and activates on Enter and Space — the same treatment
  `<hub-button>`'s element form got in 22.8.0. Because it now reports as a button, do not
  nest a `<hub-fab>` inside another interactive element, and give it an `aria-label` when
  all it contains is an icon.

- **`trigger="hover"` on `<hub-speed-dial>` lets the pointer reach the items.** The
  enter/leave pair sat on the trigger button, and the items render in a sibling column one
  `--hub-speed-dial-gap` away: starting the trip fired `mouseleave`, which closed the dial
  before the pointer arrived, so in hover mode no item could ever be pressed. Both handlers
  now sit on the host, whose box holds the button, the items and the gap between them.

- **`trigger="hover"` on `[hubDropdown]` lets the pointer reach the panel.** The panel is
  attached at body level and offset from its trigger, so leaving the trigger was closing the
  dropdown while the pointer was still crossing ground that belongs to neither. Leaving now
  only starts a short grace period, which arriving on the panel cancels; the countdown
  starts again when the pointer leaves the panel too.

- **`closeOnSelect="false"` actually keeps the panel open.** The click-outside listener
  excluded the trigger and nothing else, and the panel is not a descendant of its trigger —
  it hangs off the body — so every click on a menu item read as a click outside and closed
  the dropdown whatever the input said. The option now does what it documents, which is what
  a multi-select menu, a filter panel or a form inside a dropdown is built on.

- **The bare boolean attribute compiles beyond `<hub-button>`.** 22.11.0 fixed `disabled` and
  `loading` on the button but left the same trap everywhere else: `<hub-fab disabled>`,
  `<hub-speed-dial-item disabled>`, `<hub-dropdown-item selected>` and `closeOnSelect` on
  `[hubDropdown]` all failed with `TS2322: Type 'string' is not assignable to type
'boolean'`, because an attribute written without a value passes the empty string. `extended`
  and `collapseOnScroll` on the FAB were in the same state. All of them now use
  `booleanAttribute`, so the bare form, `=""` and `[bound]="true"` are interchangeable.
  Additive: every binding that compiled before still compiles.

- **The documentation describes the library that ships.** Both READMEs promised defaults and
  behaviour the code no longer has: the speed-dial item's `color` documented as defaulting to
  `primary` when it defaults to `default`, `collapseOnScroll` described as hiding the label on
  scroll and expanding on stop when it collapses past 50px and expands again near the top, and
  the pre-22.3.0 literals for the button padding, gap, transition and disabled opacity, which
  have read from the `--hub-ref-*` / `--hub-sys-*` tokens since that release — so anyone
  copying the block to retune a button was starting from values the library abandoned. The FAB
  table omitted `extended` and both content slots, the speed-dial table omitted `size`,
  `trigger`, `opened` and `closed`, and the mixin table omitted `hub-btn-theme`, which the
  public styles entry has forwarded since 22.9.0. The Spanish README also regained the two
  theming sections it had lost.

- **`BREAKING_CHANGES.md` names every breaking release, not one of four.** It documented only
  22.1.0, so a consumer upgrading across 22.2.0 (the `hub-btn` → `hub-button` and `[hubBtn]` →
  `[hubButton]` selector renames, plus `--hub-btn-*` → `--hub-button-*` on the shell tokens),
  22.4.0 (the `z-index` → `zindex` token renames) or 22.6.0 (the `iconOnly` removal) met
  silence. None of those three fails at compile time: the markup, the stylesheet and the
  overrides simply stop being read, which is the case a changelog has to cover.

## [22.11.0] - 2026-09-03

### Fixed

- **`<button hubButton disabled>` compiles.** `disabled` and `loading` were declared as
  `input(false)` with no transform, so the bare HTML spelling of a boolean attribute — which
  passes the empty string — failed with `TS2322: Type 'string' is not assignable to type
'boolean'`. It failed on exactly the usage `disabled`'s own documentation promises to
  mirror. Both now use `booleanAttribute`, so `disabled`, `disabled=""`, `[disabled]="true"`
  and `loading` all work. Additive: every binding that compiled before still compiles.

## [22.10.1] - 2026-09-01

### Fixed

- **A dropdown destroyed while open no longer leaves anything behind.**

    Two things outlived the view that owned them. Its overlay stayed attached to the body,
    and the directive stayed recorded as the one open dropdown — so the next dropdown to
    open anywhere called `close()` on a destroyed instance, which emits `closed` on an
    `OutputRef` nobody owns any more. The browser reports that as **NG0953**, and it showed
    up in an ordinary table: open a row menu, navigate away, open another.

    Both are now torn down on destroy, and silently: calling `close()` there would emit the
    very event that has nobody left to receive it.

## [22.10.0] - 2026-09-01

### Added

- **`hubActionsAdapter`**, so a host library can have its row actions drawn with this
  library's button and dropdown without either package depending on the other.

    It is the arrangement `hubFormControlAdapter` already uses for a table's inputs: the
    host describes what a row offers in neutral terms — icons, labels, `disabled`, the
    actions inside a menu — and this maps the description onto the real components. The
    types are declared here and mirror the host's structurally, so nothing is imported
    across the boundary and the application is the only place that knows both exist.

    Register it where the host expects it; for `ng-hub-ui-paginable`:

    ```ts
    providers: [provideHubPaginableActions(hubActionsAdapter)];
    ```

- **`hub-actions-cell`**, the component that adapter creates. Public because creating a
  component is the honest way to assemble `hubDropdown` — it needs a host element and an
  `ng-template`, which is natural in a template and awkward imperatively.

### Fixed

- **Only one dropdown is open at a time, however it was opened.**

    Closing on click-outside already made a second one _usually_ replace the first, since
    opening it is itself a click outside the first. Usually is not a guarantee: a dropdown
    opened from code produces no such click — a keyboard shortcut, a menu restored after a
    re-render, a table row opening its own — and both panels stayed up.

- **A click on a row action no longer reaches whatever surrounds it.** Drawn inside a
  clickable row — a table row that opens a detail page — pressing an action navigated
  away, and the action's own effect was lost with the screen it happened on.

## [22.9.4] - 2026-09-01

### Changed

- **The `homepage` in the manifest points at this library's own documentation page** rather than at
  the site root. It is the link a registry shows beside the package and the one a reader clicks from
  it, and landing on a front page they then have to search is a worse answer than landing on the
  reference for the package they were already looking at. Metadata only — no code, no types, no
  styles change, and nothing a consumer imports is affected.

## [22.9.3] - 2026-08-17

### Fixed

- **The published package declared no licence.** An absent `license` field is not neutral — a registry reports it as unlicensed, which legally reads as all rights reserved, the most restrictive state possible rather than the most open. The intent was always MIT; it is now stated in `package.json` and carried in a `LICENSE` file that ships with the package.

## [22.9.2] - 2026-08-08

### Fixed

- Documentation links now point at the canonical localized URLs. The README linked to `https://hubui.dev/<path>` with no locale prefix and no trailing slash, and both forms are 301-redirected, so every reader arriving from npm or GitHub landed on a redirect instead of the canonical page.

## [22.9.1] - 2026-07-26

### Fixed

- Declared the real `ng-hub-ui-utils` peer range: `>=22.7.0`. The library imports `resolveHubAccent` (utils 22.7.0) and the overlay engine; the previous `>=1.0.0` floor resolved to a utils major that lacks those symbols, producing installs that compile but fail at runtime.

## [22.9.0] - 2026-07-07

### Added

- **`hub-btn-theme(...)` mixin** — one-call token theming for `<hub-button>` / `[hubBtn]`: `accent` (drives the role family) plus `border-radius`, `padding-x/-y`, `font-size`. Null-defaulted and additive; the variant-registration mixins (`hub-btn-color-rules`, `hub-fab-color`, `hub-dropdown-*-color`) stay for registering new named accents. `@use 'ng-hub-ui-buttons/styles' as *;`.

### Changed

- **`<hub-button>` / fab / speed-dial / dropdown `[color]` accepts ANY colour.** On top of the built-in semantic accents, the input now also accepts a **registered custom accent** and a **literal colour** (`#ff0000`, `rgb(...)`, `oklch(...)`, a CSS named colour), resolved through the shared `resolveHubAccent` helper (imported from `ng-hub-ui-utils`): a bareword becomes `var(--hub-sys-color-<name>, <name>)`; a literal is used as-is. The single `--hub-<comp>-accent` slot derives the rest of the family, so built-in colours are unchanged.
- **Internal — host bindings moved to the `host` metadata object.** `@HostBinding` / `@HostListener` decorators were replaced by the `host` object in the component/directive metadata (Angular style guide). No public API or behaviour change.

## [22.8.0] - 2026-07-05

### Added

- **Open-set colour API.** `HubSemanticColor` is now `HubSemanticBuiltinColor | (string & {})`: the nine built-in accents (`primary`, `secondary`, `success`, `danger`, `warning`, `info`, and now `neutral`, `light`, `dark` — which the accent loop and the `--hub-sys-color-{neutral,light,dark}` ds tokens already emitted) **plus any custom string**. A product can register a bespoke accent with `hub-btn-color-rules('brand')` (or a bare `--hub-btn-accent` rule) and use `<hub-button color="brand">` with no cast — the button derives the whole role family from the single slot at runtime. The new `HubSemanticBuiltinColor` type is exported for iterating the canonical set.
- **`loading` now fully disables the button.** In addition to the spinner, a loading button reflects `aria-busy="true"` and the native `disabled` attribute, drops out of the tab order (`tabindex="-1"` on the element form) and ignores pointer and keyboard activation — so an in-flight submit cannot fire twice. Previously `loading` only set `pointer-events: none`, leaving keyboard activation and form submission live.
- **Swappable SVG spinner via `--hub-button-spinner`.** The loading glyph is now an SVG exposed as a CSS variable (`--hub-button-spinner`, a `url("data:image/svg+xml,…")` painted through `mask` so it inherits the button's `currentColor`), with `--hub-button-spinner-duration` for the spin speed (and the existing `--hub-button-spinner-size`). Point the token at any SVG to replace the loader — no recompilation. Replaces the previous hard-coded CSS-border spinner. Honours `prefers-reduced-motion` by slowing the spin.
- **Overridable hover / pressed token slots** on the button. Hover is now driven by `--hub-btn-hover-bg` (default `var(--hub-btn-accent-subtle)`), `--hub-btn-hover-border` (default `transparent`) and `--hub-btn-hover-color` (default `var(--hub-btn-accent-emphasis)`); a new pressed family adds `--hub-btn-active-bg` (default `color-mix(in oklch, var(--hub-btn-accent) 70%, var(--hub-sys-color-ink, #212529))`), `--hub-btn-active-border` (default `transparent`) and `--hub-btn-active-color` (default `var(--hub-btn-accent-on)`). Each appearance re-points only the slots it needs, so a consumer can retune a single interaction colour with one CSS variable — no recompilation.
- **`:active` (pressed) state** on every button appearance (`&:active:not([disabled]):not(.hub-btn-disabled)`), reading the new `--hub-btn-active-*` slots. Previously buttons had no pressed feedback.
- **Element-form keyboard accessibility.** The `<hub-button>` element form (which cannot swap its host tag for a native `<button>`) now advertises `role="button"`, a focusable `tabindex` (`0`, or `-1` when inert — disabled or loading), `aria-disabled` while inert, and activates on Enter/Space (`preventDefault` on Space to avoid scrolling). The `[hubButton]` attribute form on a native `<button>`/`<a>` adds none of these bindings, so it stays free of redundant `role`/`tabindex`.

### Changed

- **`hub-btn-variant-rules` mixin** gained `$active-bg` / `$active-border` / `$active-color` parameters and now routes both the `:hover` and `:active` branches through the overridable `--hub-btn-hover-*` / `--hub-btn-active-*` slots. The `$hover-*` parameters now default to `null` (fall back to the host slot defaults). Existing visuals are unchanged.

## [22.7.0] - 2026-07-02

### Added

- **Speed-dial label tokens** `--hub-speed-dial-label-bg` (default `var(--hub-sys-color-ink, #212529)`) and `--hub-speed-dial-label-color` (default `var(--hub-sys-surface-page, #ffffff)`): theme-aware inverted pair for the tooltip-style item label chip.

### Fixed

- **Speed-dial and dropdown no longer crash SSR/prerender with `document is not defined`.** `HubSpeedDialComponent` and `HubDropdownDirective` subscribed to the global `document`'s `keydown` in their constructors (Escape-to-close), which threw a `ReferenceError` on the server and aborted rendering of any page containing them. The listeners now use the injected `DOCUMENT` and are only wired in the browser (`isPlatformBrowser` guard); the dropdown's scroll/click-outside handlers also use the injected `DOCUMENT`.
- **Speed-dial item label rendered inverted when the ds tokens were loaded**: the chip is designed as a dark tooltip-style label, but it consumed `--hub-sys-color-surface-default` / `--hub-sys-text-primary` (white background + dark text with ds loaded). It now consumes the new `--hub-speed-dial-label-bg` / `--hub-speed-dial-label-color` tokens, which resolve to ink-on-surface — dark chip on light themes, light chip on dark themes.
- **Token fallbacks realigned to the ds (ng-hub-ui-ds) light defaults**, so the with-ds and without-ds renders match: `--hub-sys-color-border-subtle` `#e2e8f0` → `#dee2e6`, `--hub-sys-color-text-subtle` `#94a3b8` → `#6c757d`, `--hub-sys-color-surface-subtle` `#f8fafc` → `#f8f9fa`, `--hub-sys-color-surface-default` `#fff` → `#ffffff`, `--hub-sys-shadow-sm` → `0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)`, `--hub-sys-shadow-md` → `0 0.5rem 1rem rgba(0, 0, 0, 0.15)`, `--hub-sys-shadow-lg` → `0 1rem 3rem rgba(0, 0, 0, 0.175)`; white fallbacks normalized to the ds spelling `#ffffff`.

### Changed

- **Hardcoded style values now consume ds tokens** (same rendered value, ds-aligned fallback): dropdown panel border width → `var(--hub-ref-border-width, 1px)`, dropdown divider margin → `var(--hub-ref-space-1, 0.25rem)`, speed-dial item gap → `var(--hub-speed-dial-gap, 0.625rem)`, button transition → `var(--hub-sys-transition-fast, all 0.15s ease-in-out)`.

## [22.6.0] - 2026-06-30

### Changed

- **Icons in buttons are projected, not configured.** `<hub-button>` / `[hubButton]` stays icon-library agnostic: project a `<hub-icon>` (or any element) as the button's content. The icon's side follows the markup order (before the label = leading, after = trailing) and the icon/label gap is the `--hub-button-gap` token. No providers or renderer wiring — so there is intentionally **no** `icon` input.

### Removed

- **`iconOnly` input and the forced square layout (`:host(.hub-btn-icon)`)** _(breaking)_. A button now sizes to its content; for an icon-only button, project just the icon and set an `aria-label`. Symmetric padding keeps it visually balanced without a dedicated mode.

## [22.5.0] - 2026-06-30

### Changed

- **`HubBtnComponent` renamed to `HubButtonComponent`.** `HubBtnComponent` is still exported as a deprecated alias, so existing imports keep working.
- **`HubButtonComponent` now has a dual selector `hub-button, [hubButton]`** — the same component works both as an element (`<hub-button>`) and as an attribute on any native host (`<button hubButton>` / `<a hubButton>`). The attribute form now also renders the loading spinner (it is a real component template), which the old directive could not.

### Deprecated

- **`HubBtnDirective`** is removed and replaced by `HubButtonComponent` (which now matches `[hubButton]`). `HubBtnDirective` is still exported as a deprecated alias of `HubButtonComponent` for backward compatibility.

## [22.4.0] - 2026-06-26

### Added

- Local accent slot `--hub-btn-accent` (default `var(--hub-sys-color-primary, #0d6efd)`): the single per-component colour input from which the whole role family is derived.
- Runtime-derived role family from the slot, recomputed live with `color-mix()` / relative colour — no recompilation:
    - `--hub-btn-accent-emphasis` = `color-mix(in oklch, accent 80%, var(--hub-sys-color-ink))` (hover / active).
    - `--hub-btn-accent-subtle` = `color-mix(in oklch, accent 12%, var(--hub-sys-surface-page))` (soft fills).
    - `--hub-btn-accent-on` = grayscale contrast flip of the accent (`oklch(from … clamp(0, (0.62 - l) * 1000, 1) 0 h)`) — the new on-accent contrast pair, replacing the old `--hub-sys-color-{v}-on-default` lookup.
- Open-set theming at runtime: any new accent (e.g. `brand`) works with a single CSS rule that points the slot at a colour — `.hub-btn-brand { --hub-btn-accent: var(--hub-sys-color-brand); }` — and emphasis / subtle / on derive themselves. The open path no longer depends on the `@each` or on recompiling the library.

### Changed

- Canonical `zindex` token names (BREAKING): `--hub-fab-z-index` → `--hub-fab-zindex`, `--hub-dropdown-panel-z-index` → `--hub-dropdown-panel-zindex`, `--hub-speed-dial-z-index` → `--hub-speed-dial-zindex` (no hyphen, matching the `--hub-sys-zindex-*` convention).
- Decoupled appearance from colour: the `solid` / `outline` / `soft` / `ghost` / `link` rules now consume ONLY the local `--hub-btn-accent*` slot family, so they are accent-agnostic and apply to any variant (known or user-registered).
- Known-variant loop expanded from 5 to the 9 canonical accents — `primary, secondary, success, danger, warning, info, neutral, light, dark` — where each class only points `--hub-btn-accent` at its `--hub-sys-color-{variant}`.
- `hub-btn-variant-rules(...)` no longer takes a `$type` argument; its colour defaults now read the local slot family instead of per-type `--hub-sys-color-{type}-*` tokens.
- `hub-btn-color-rules($type)` now registers a variant by setting the local accent slot (one declaration) instead of emitting five appearance blocks.
- Migrated every `color-mix(in srgb, …)` to `in oklch` (soft hover mix and the spinner border).

### Removed

- Per-variant role lookups (`--hub-sys-color-{type}-default` / `-emphasis` / `-subtle` / `-on-default`) from the component and mixins; the local slot now derives these roles, so the library consumes only the accent and the ds-provided `-on` contrast pattern.

## [22.3.1] - 2026-06-25

### Fixed

- Design-token consistency pass: aligned inline fallback defaults with the canonical `ng-hub-ui-ds` values and routed hardcoded literals (z-index, font-weight, line-height, radii and theme-aware colours) through their `--hub-sys-*` / `--hub-ref-*` tokens, so they follow the active theme. No visual change when the ds tokens are loaded.

## [22.3.0] - 2026-06-25

### Changed

- Consolidated every dimension token onto the shared `--hub-ref-*` reference scale, so button / FAB / dropdown sizing resolves through the design-system tokens instead of hand-tuned rem literals (matches the Figma `ff/button`, `ff/dropdown` and `ff/fab` variable layer):
    - Button base: `--hub-button-padding-x` `0.875rem` → `var(--hub-ref-space-3)`, `--hub-button-padding-y` `0.4375rem` → `var(--hub-ref-space-2)`, `--hub-button-gap` `0.375rem` → `var(--hub-ref-space-2)`, `--hub-button-disabled-opacity` `0.55` → `var(--hub-sys-opacity-disabled)`.
    - Button size ramp `sm` / `lg` / `xl` now references `--hub-ref-space-*` and `--hub-ref-font-size-*`.
    - Dropdown: `--hub-dropdown-item-padding-x/y`, the item inner `gap`, `--hub-dropdown-panel-padding-y` and the `dropdown-header` padding/font fall back to `--hub-ref-*`.
    - FAB: `--hub-fab-offset` → `var(--hub-ref-space-3)`, extended-FAB `gap` → `var(--hub-ref-space-2)`.
- Visual note: a few defaults shift to land on the reference scale (button `md` padding 14→16px / 7→8px, gap 6→8px; dropdown item padding 14→16px; disabled opacity 0.55→0.65). Behaviour is unchanged.

## [22.2.1] - 2026-06-23

### Changed

- `btn.component.ts` renamed to `button.component.ts` for naming consistency with the element selector.

## [22.2.0] - 2026-06-23

### Changed

- `HubBtnComponent` selector renamed from `hub-btn` to `hub-button`.
- `HubBtnDirective` selector renamed from `[hubBtn]` to `[hubButton]`.
- CSS custom properties renamed from `--hub-btn-*` to `--hub-button-*` for naming consistency with the element selector.
- `peerDependencies`: `ng-hub-ui-utils` corrected to `>=1.0.0` (published package follows a different versioning scheme, not aligned with Angular major).

## [22.1.0] - 2026-06-23

### Added

- `HubDropdownDirective`: panel closes automatically on scroll to keep it aligned with the trigger
- Public SCSS mixin API at `ng-hub-ui-buttons/styles`: `hub-btn-solid-rules`, `hub-btn-outline-rules`, `hub-btn-soft-rules`, `hub-btn-ghost-rules`, `hub-btn-link-rules`, `hub-btn-color-rules`, `hub-fab-color`, `hub-dropdown-panel-color`, `hub-dropdown-item-color` and their `*-rules` variants — lets third-party developers register custom semantic colors without modifying the library

### Changed

- `HubSpeedDialComponent`: trigger slot renamed from `slot="trigger"` to `hubTrigger` attribute
- `HubSpeedDialItemComponent` and `HubDropdownItemComponent`: `icon` input now expects a CSS class string (e.g. `fa-solid fa-plus`) rendered via `<i [class]="icon()">` instead of raw text content
- All component styles migrated to `:host` selectors for correct Angular Emulated ViewEncapsulation behavior

### Fixed

- `HubFabComponent`: added `ViewEncapsulation.None`; when nested inside `HubSpeedDialComponent` now uses `position: static` instead of `position: fixed`
- Speed-dial position variants now include `align-items` so action items expand flush with the trigger button

## [22.0.0] - 2026-06-17

### Added

- `HubBtnComponent` (`<hub-btn>`) — standalone button component with signal-based inputs: `variant` (solid | outline | soft | ghost | link), `color` (semantic), `size` (sm | md | lg | xl), `iconOnly`, `loading`, `disabled`
- `HubBtnDirective` (`[hubBtn]`) — attribute-style directive exposing identical API for use on native `<button>` and `<a>` elements
- `HubFabComponent` (`<hub-fab>`) — floating action button with 9-position grid (`top-start` … `bottom-end` + `center`), `collapseOnScroll` debounced via passive scroll listener, and CSS logical properties for RTL support
- `HubSpeedDialComponent` (`<hub-speed-dial>`) — expandable FAB menu; exposes `toggle()`, `open()`, `close()` and a two-way `isOpen` model; closes on Escape
- `HubSpeedDialItemComponent` (`<hub-speed-dial-item>`) — individual action item projected inside `HubSpeedDialComponent`
- `HubDropdownDirective` (`[hubDropdown]`) — overlay-based dropdown trigger using `OverlayService` from `ng-hub-ui-utils`; supports `placement`, `trigger` (click | hover), `closeOnSelect`, `offsetY`, `panelClass`; keyboard-close on Escape; exposes `open()`, `close()`, `toggle()` and `isOpen` two-way model
- `HubDropdownPanelComponent` (`<hub-dropdown-panel>`) — styled panel wrapper with optional semantic `color` accent border
- `HubDropdownItemComponent` (`<hub-dropdown-item>`) — menu item with optional `icon`, `selected` indicator, semantic `color`, `disabled` state, and `itemClick` output
- `HubDropdownDividerComponent` (`<hub-dropdown-divider>`) — visual separator with `role="separator"`
- `HubDropdownHeaderComponent` (`<hub-dropdown-header>`) — uppercase group label
- SCSS token system: `:where()` zero-specificity defaults + `@each` semantic color loops for all variants
- CSS logical properties throughout for RTL/LTR compatibility
- Full Vitest unit test suite (40 tests across all components and directives)
