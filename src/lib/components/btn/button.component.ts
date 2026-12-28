import {
	booleanAttribute,
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	ElementRef,
	inject,
	input,
	output,
	signal
} from '@angular/core';
import { resolveHubAccent } from 'ng-hub-ui-utils';
import { HUB_BUTTONS_CONFIG } from '../../buttons-config';
import { HubBtnSize, HubBtnVariant, HubSemanticColor } from '../../models/button.types';

let holdAnnouncer: HTMLElement | undefined;

/**
 * Says the hold's progress to screen readers through one shared, visually hidden live region.
 * It lives outside the button because a button's children are presentational and a live
 * region inside it is not reliably read. Server rendering never holds, so `document` is there.
 */
function announceHoldProgress(fraction: number): void {
	if (!holdAnnouncer?.isConnected) {
		holdAnnouncer = document.createElement('div');
		holdAnnouncer.setAttribute('role', 'status');
		holdAnnouncer.setAttribute('aria-live', 'polite');
		holdAnnouncer.style.cssText =
			'position:fixed;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
		document.body.appendChild(holdAnnouncer);
	}
	holdAnnouncer.textContent = new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'percent' }).format(
		fraction
	);
}

/**
 * Styled button. Applies `hub-btn` CSS classes computed from signal inputs and
 * renders an optional loading spinner around the projected content.
 *
 * Usable in two interchangeable forms from the same class:
 * - As an element: `<hub-button variant="solid" color="primary">Save</hub-button>`.
 * - As an attribute on any host: `<button hubButton>Save</button>` / `<a hubButton href="…">Link</a>`.
 *
 * Prefer the attribute form on a native `<button>` / `<a>` when you need real button
 * semantics (focus, keyboard activation, form submission). The `<hub-button>` **element**
 * form is only a styling host — a component cannot swap its own host tag for a native
 * `<button>` — so it self-advertises `role="button"`, a focusable `tabindex`, and
 * Enter/Space keyboard activation to stay accessible. The `[hubButton]` attribute form on
 * a native `<button>`/`<a>` adds **none** of these bindings (the host is already
 * interactive; a redundant `role`/`tabindex` would be harmful).
 *
 * **Accessibility caveat:** an element-form `<hub-button>` now reports `role="button"`,
 * so it must not be nested inside another interactive element (a `<button>`, `<a>` or any
 * host that is itself a control), which would produce an invalid nested-interactive tree.
 *
 * **Icons:** project whatever you want as content — the button is icon-library
 * agnostic. The icon's position follows the markup order, and the label/icon gap
 * is the `--hub-button-gap` token:
 *
 * ```html
 * <button hubButton><hub-icon name="floppy-disk" /> Save</button>
 * <button hubButton>Next <hub-icon name="arrow-right" /></button>
 * <button hubButton aria-label="Settings"><hub-icon name="gear" /></button>
 * ```
 *
 * **Hold to confirm:** `holdToConfirm` turns the button into a press-and-hold control for
 * dangerous actions such as deleting. The button fills while it is held and `holdConfirmed`
 * fires only when the hold completes; the ordinary `click` never fires in this mode.
 */
@Component({
	selector: 'hub-button, [hubButton]',
	standalone: true,
	templateUrl: './button.component.html',
	styleUrl: './button.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	host: {
		class: 'hub-btn',
		'[class]': '_hostClass',
		'[style.--hub-btn-accent]': '_accent',
		'[attr.disabled]': '_disabledAttr',
		'[attr.aria-busy]': '_ariaBusy',
		'[attr.aria-disabled]': '_ariaDisabled',
		'[attr.role]': '_role',
		'[attr.tabindex]': '_tabindex',
		'[attr.aria-description]': '_holdDescription',
		'[style.--hub-button-hold-duration]': '_holdDurationVar',
		'(keydown)': '_onKeydown($event)',
		'(keyup)': '_onKeyup($event)',
		'(pointerdown)': '_onPointerdown($event)',
		'(pointerup)': '_cancelHold()',
		'(pointerleave)': '_cancelHold()',
		'(pointercancel)': '_cancelHold()',
		'(blur)': '_cancelHold()',
		'(contextmenu)': '_onContextmenu($event)'
	}
})
export class HubButtonComponent {
	/**
	 * Whether this instance renders as the `<hub-button>` element (vs `[hubButton]` on a
	 * native host). Read once from the host tag at construction — a static host fact that
	 * is available immediately (unlike input signals, which are not populated in the
	 * constructor). Gates the a11y host bindings so they only apply to the element form.
	 */
	private readonly _isElementForm = inject(ElementRef).nativeElement.tagName === 'HUB-BUTTON';

	/** Visual style of the button. */
	variant = input<HubBtnVariant>('solid');

	/** Accent. Defaults to the application's `provideHubButtons({ color })`, or `primary`. */
	color = input<HubSemanticColor>(inject(HUB_BUTTONS_CONFIG).color);

	/** Size token. */
	size = input<HubBtnSize>('md');

	/**
	 * When true, shows the spinner and marks the button **busy and disabled**: it
	 * reflects `aria-busy="true"`, becomes non-focusable and inert to pointer and
	 * keyboard, and (like {@link disabled}) reflects the native `disabled` attribute
	 * so an in-flight submit button cannot be triggered twice.
	 */
	loading = input(false, { transform: booleanAttribute });

	/**
	 * Mirrors the native disabled attribute on the host element.
	 *
	 * Transformed, so the bare HTML form works: `<button hubButton disabled>` passes the
	 * empty string an attribute without a value carries, which an untransformed
	 * `input(false)` rejects at compile time — on the very spelling the name promises.
	 */
	disabled = input(false, { transform: booleanAttribute });

	/**
	 * Turns the button into a press-and-hold control: it fills while it is held and
	 * {@link holdConfirmed} fires when the hold completes. Releasing, leaving the button or
	 * losing focus before that cancels and empties the fill. The ordinary `click` never fires
	 * in this mode, so a handler bound to it cannot run the action by accident.
	 */
	holdToConfirm = input(false, { transform: booleanAttribute });

	/** Milliseconds the button has to be held before {@link holdConfirmed} fires. */
	holdDuration = input(1500);

	/**
	 * Instruction read out by assistive tech while {@link holdToConfirm} is on, as the button's
	 * description. Pass the translated text; the default is English.
	 */
	holdLabel = input('Hold to confirm');

	/** Emits once when a hold lasts the whole {@link holdDuration}. */
	holdConfirmed = output<void>();

	/** True while a hold is in progress; drives the fill. */
	protected readonly _holding = signal(false);

	private _holdTimer: ReturnType<typeof setTimeout> | undefined;

	private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

	constructor() {
		// Capture phase on the host itself, so it runs before any `(click)` the consumer bound:
		// a native button turns Enter and a stray pointer sequence into a click, and in hold mode
		// the only way to the action is through `holdConfirmed`.
		this._host.addEventListener(
			'click',
			(event) => {
				if (this.holdToConfirm()) {
					event.stopImmediatePropagation();
					event.preventDefault();
				}
			},
			true
		);
		inject(DestroyRef).onDestroy(() => this._cancelHold());
	}

	/**
	 * True while the button must not respond to interaction — either explicitly
	 * {@link disabled} or busy {@link loading}. Drives the native `disabled`
	 * reflection, the tab-order removal and the keyboard-activation guard so both
	 * states are inert through a single source of truth.
	 */
	private get _isInert(): boolean {
		return this.disabled() || this.loading();
	}

	/** Computed CSS classes applied to the host element via the `[class]` host binding. */
	protected get _hostClass(): string {
		return [
			`hub-btn-${this.variant()}`,
			// Picks up the glass layer's values (ng-hub-ui-ds) on the appearances that use them.
			this.variant() === 'link' ? '' : 'hub-glass-surface',
			`hub-btn-${this.color()}`,
			`hub-btn-${this.size()}`,
			this.loading() ? 'hub-btn-loading' : '',
			this.disabled() ? 'hub-btn-disabled' : '',
			this.holdToConfirm() ? 'hub-btn-hold' : '',
			this._holding() ? 'hub-btn-holding' : ''
		]
			.filter(Boolean)
			.join(' ');
	}

	/**
	 * The single semantic accent consumed by the stylesheet (`--hub-btn-accent`),
	 * from which every visual role (emphasis / subtle / on) is derived at runtime.
	 *
	 * Accepts ANY colour: a bareword (a built-in semantic name, a host-registered
	 * accent or a CSS named colour) resolves to its `--hub-sys-color-<name>` token
	 * with the bareword itself as the raw fallback, so unregistered names still
	 * paint; a literal (`#hex`, `rgb()`, `oklch()`, `var(...)`) is passed through
	 * unchanged. The built-in `hub-btn-<color>` appearance classes remain in place.
	 */
	protected get _accent(): string | null {
		return resolveHubAccent(this.color());
	}

	/** Reflects the inert state (disabled or loading) as the native `disabled` attribute. */
	protected get _disabledAttr(): true | null {
		return this._isInert ? true : null;
	}

	/** Announces the busy state to assistive tech while loading. */
	protected get _ariaBusy(): 'true' | null {
		return this.loading() ? 'true' : null;
	}

	/**
	 * Conveys the inert state to assistive tech on the element form, whose custom
	 * host tag does not natively expose `disabled`. Bound to nothing for the
	 * attribute form (its native host already exposes the state).
	 */
	protected get _ariaDisabled(): 'true' | null {
		return this._isElementForm && this._isInert ? 'true' : null;
	}

	/**
	 * Advertises `role="button"` for the element form only. The attribute form binds
	 * nothing (its native host already exposes the correct role).
	 */
	protected get _role(): 'button' | null {
		return this._isElementForm ? 'button' : null;
	}

	/**
	 * Makes the element form keyboard-focusable (`0`), or removes it from the tab order
	 * when inert — disabled or loading (`-1`). Bound to nothing for the attribute form.
	 */
	protected get _tabindex(): number | null {
		if (!this._isElementForm) {
			return null;
		}

		return this._isInert ? -1 : 0;
	}

	/** Description announced with the button while it asks for a hold. */
	protected get _holdDescription(): string | null {
		return this.holdToConfirm() ? this.holdLabel() : null;
	}

	/** Duration handed to the stylesheet, so the fill and the wait share one number. */
	protected get _holdDurationVar(): string | null {
		return this.holdToConfirm() ? `${this.holdDuration()}ms` : null;
	}

	/** Starts a hold from the primary pointer button, mouse or touch. */
	protected _onPointerdown(event: PointerEvent): void {
		if (event.button === 0) {
			this._startHold();
		}
	}

	/** A long press on touch opens the context menu, which would cancel the hold half way. */
	protected _onContextmenu(event: Event): void {
		if (this.holdToConfirm()) {
			event.preventDefault();
		}
	}

	/** Releasing Enter or Space before the end cancels, and keeps the browser from turning the release into a click. */
	protected _onKeyup(event: KeyboardEvent): void {
		if (this.holdToConfirm() && this._isHoldKey(event)) {
			event.preventDefault();
			this._cancelHold();
		}
	}

	private _isHoldKey(event: KeyboardEvent): boolean {
		return event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar';
	}

	/**
	 * Fills for {@link holdDuration} in four steps. The wait is a timer, not the CSS animation,
	 * so it holds under `prefers-reduced-motion`, where the fill is not animated. Each quarter is
	 * announced once to screen readers instead of every frame.
	 */
	private _startHold(): void {
		if (!this.holdToConfirm() || this._isInert || this._holding()) {
			return;
		}

		this._holding.set(true);
		const step = (done: number): void => {
			this._holdTimer = setTimeout(() => {
				if (done < 4) {
					announceHoldProgress(done / 4);
					step(done + 1);
				} else {
					this._cancelHold();
					if (!this._isInert) {
						this.holdConfirmed.emit();
					}
				}
			}, this.holdDuration() / 4);
		};
		step(1);
	}

	/** Stops the wait and empties the fill; a no-op when nothing is being held. */
	protected _cancelHold(): void {
		if (this._holdTimer === undefined) {
			return;
		}
		clearTimeout(this._holdTimer);
		this._holdTimer = undefined;
		this._holding.set(false);
		// Emptied so the same quarter is announced again on the next hold.
		holdAnnouncer?.replaceChildren();
	}

	/**
	 * Emulates native button keyboard activation for the element form: Enter or Space
	 * triggers a click. Space additionally calls `preventDefault()` to stop the page from
	 * scrolling. No-op for the attribute form (the native host already handles keys) and
	 * while inert (disabled or loading).
	 * @param event The originating keyboard event.
	 */
	protected _onKeydown(event: KeyboardEvent): void {
		if (this.holdToConfirm() && this._isHoldKey(event)) {
			// A held key repeats keydown; only the first one starts the hold.
			event.preventDefault();
			if (!event.repeat) {
				this._startHold();
			}
			return;
		}

		if (!this._isElementForm || this._isInert) {
			return;
		}

		const isSpace = event.key === ' ' || event.key === 'Spacebar';

		if (event.key === 'Enter' || isSpace) {
			if (isSpace) {
				event.preventDefault();
			}

			(event.currentTarget as HTMLElement).click();
		}
	}
}
