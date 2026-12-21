import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HubButtonComponent } from '../components/btn/button.component';
import { HubDropdownDividerComponent } from '../components/dropdown-divider/dropdown-divider.component';
import { HubDropdownItemComponent } from '../components/dropdown-item/dropdown-item.component';
import { HubDropdownPanelComponent } from '../components/dropdown-panel/dropdown-panel.component';
import { HubDropdownDirective } from '../directives/dropdown.directive';
import { HubBtnVariant } from '../models/button.types';
import { HubActionsCellConfig, HubRowAction, HubRowActionItem, HubRowButtonAction, HubRowMenuAction } from './actions.types';

/** The appearances this library draws; anything else falls back to `soft`. */
const KNOWN_VARIANTS: ReadonlyArray<HubBtnVariant> = ['solid', 'outline', 'soft', 'ghost', 'link'];

/**
 * One table row's actions, drawn with the design system's own button and dropdown.
 *
 * Exists so the adapter can create a single component instead of assembling a directive,
 * a template reference and a panel by hand: `hubDropdown` needs a host element and an
 * `ng-template`, which is natural in a template and awkward imperatively.
 *
 * It knows nothing about tables. Its input is the neutral description a host library
 * hands over, which is what keeps `ng-hub-ui-buttons` free of any dependency on the
 * library that renders it.
 */
@Component({
	selector: 'hub-actions-cell',
	standalone: true,
	imports: [
		NgClass,
		HubButtonComponent,
		HubDropdownDirective,
		HubDropdownPanelComponent,
		HubDropdownItemComponent,
		HubDropdownDividerComponent
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		@if (folded(); as groups) {
			<button
				hubButton
				type="button"
				variant="soft"
				color="neutral"
				class="hub-actions-cell__more"
				[attr.title]="moreLabel()"
				[attr.aria-label]="moreLabel()"
				[hubDropdown]="foldedPanel"
				[placement]="config().placement ?? 'bottom-end'"
				(click)="$event.stopPropagation()"
			>
				<svg class="hub-actions-cell__more-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
					<circle cx="8" cy="3" r="1.4" />
					<circle cx="8" cy="8" r="1.4" />
					<circle cx="8" cy="13" r="1.4" />
				</svg>
			</button>

			<ng-template #foldedPanel>
				<hub-dropdown-panel>
					@for (group of groups; track $index) {
						@if (!$first) {
							<hub-dropdown-divider />
						}
						@for (item of group; track $index) {
							<hub-dropdown-item
								[icon]="item.icon"
								[disabled]="item.disabled"
								[color]="item.color === 'danger' ? 'danger' : 'default'"
								(itemClick)="item.onSelect()"
							>
								{{ item.label ?? item.tooltip }}
							</hub-dropdown-item>
						}
					}
				</hub-dropdown-panel>
			</ng-template>
		} @else {
			@for (action of config().actions; track $index) {
				@if (asMenu(action); as menu) {
					<button
						hubButton
						type="button"
						[variant]="asVariant(menu.variant)"
						[color]="menu.color ?? 'neutral'"
						[disabled]="menu.disabled"
						[attr.title]="menu.tooltip ?? null"
						[attr.aria-label]="menu.tooltip ?? menu.label ?? null"
						[hubDropdown]="panel"
						[placement]="menu.placement ?? 'bottom-end'"
						(click)="$event.stopPropagation()"
					>
						@if (menu.icon) {
							<i [ngClass]="menu.icon" aria-hidden="true"></i>
						}
						@if (menu.label) {
							<span>{{ menu.label }}</span>
						}
					</button>

					<ng-template #panel>
						<hub-dropdown-panel>
							@for (item of menu.items; track $index) {
								<hub-dropdown-item [icon]="item.icon" [disabled]="item.disabled" (itemClick)="item.onSelect()">
									{{ item.label }}
								</hub-dropdown-item>
							}
						</hub-dropdown-panel>
					</ng-template>
				} @else {
					<button
						hubButton
						type="button"
						[variant]="asVariant(action.variant)"
						[color]="action.color ?? 'neutral'"
						[disabled]="action.disabled"
						[attr.title]="action.tooltip ?? null"
						[attr.aria-label]="action.tooltip ?? action.label ?? null"
						[holdToConfirm]="!!holdOf(action)"
						[holdLabel]="holdOf(action)?.holdLabel ?? 'Hold to confirm'"
						(holdConfirmed)="onHold(action)"
						(click)="onSelect(action, $event)"
					>
						@if (action.icon) {
							<i [ngClass]="action.icon" aria-hidden="true"></i>
						}
						@if (action.label) {
							<span>{{ action.label }}</span>
						}
					</button>
				}
			}
		}
	`,
	styles: `
		.hub-actions-cell__more {
			min-inline-size: var(--hub-button-min-height, 2.375rem);
			padding-inline: 0;
		}

		.hub-actions-cell__more-icon {
			display: block;
			inline-size: 1em;
			block-size: 1em;
		}
	`,
	host: {
		class: 'hub-actions-cell',
		style: 'display: inline-flex; align-items: center; gap: var(--hub-ref-space-2, 0.5rem);'
	}
})
export class HubActionsCellComponent {
	readonly config = input.required<HubActionsCellConfig>();

	/** Name of the ⋮ trigger when the actions are folded. */
	protected readonly moreLabel = computed(() => this.config().moreLabel ?? 'More actions');

	/**
	 * The actions as the folded menu lists them, or `null` while they are drawn in the row.
	 *
	 * Loose buttons gather in one group, in their order; each menu becomes a group of its own,
	 * so the divider keeps what the consumer had put behind a separate trigger apart. A disabled
	 * menu leaves its entries drawn and refused, as its trigger was.
	 */
	protected readonly folded = computed<ReadonlyArray<ReadonlyArray<HubRowActionItem>> | null>(() => {
		const { actions, collapsed } = this.config();
		if (!collapsed) {
			return null;
		}

		const groups: HubRowActionItem[][] = [];
		let loose: HubRowActionItem[] | null = null;
		for (const action of actions) {
			if (action.kind === 'menu') {
				loose = null;
				groups.push(action.items.map((item) => (action.disabled ? { ...item, disabled: true } : item)));
			} else {
				if (!loose) {
					loose = [];
					groups.push(loose);
				}
				loose.push(action);
			}
		}
		return groups.filter((group) => group.length > 0);
	});

	/**
	 * Narrows an action to a menu, for the template's `@if (…; as menu)`.
	 *
	 * A type guard rather than a `kind` comparison in the template, because the template
	 * cannot narrow a union on its own and would otherwise need a cast at every field.
	 */
	protected asMenu(action: HubRowAction): HubRowMenuAction | null {
		return action.kind === 'menu' ? action : null;
	}

	/** The action when it asks for a hold, for the template's bindings; `null` otherwise. */
	protected holdOf(action: HubRowAction): HubRowButtonAction | null {
		return action.kind === 'button' && action.holdToConfirm ? action : null;
	}

	/**
	 * Narrows the host's open vocabulary onto this library's closed one.
	 *
	 * A host names appearances in its own terms and leaves the type open — the table, for
	 * one, has a `default` that means «the plain bordered button I have always drawn», a
	 * name this library does not have. Anything unrecognised becomes `soft`, which is what
	 * a row action looks like here, rather than a type error in code that works.
	 */
	protected asVariant(variant: string | undefined): HubBtnVariant {
		return KNOWN_VARIANTS.includes(variant as HubBtnVariant) ? (variant as HubBtnVariant) : 'soft';
	}

	/**
	 * Runs the action and keeps the click from reaching the row underneath.
	 *
	 * A host that draws these inside clickable rows — a table whose rows open a detail
	 * page — would otherwise navigate away every time somebody pressed a row action, and
	 * the action's own effect would be lost with the screen it happened on. A click on an
	 * action is never a click on what surrounds it, whoever surrounds it.
	 */
	protected onSelect(action: HubRowAction, event: Event): void {
		event.stopPropagation();

		if (action.kind === 'menu' || action.disabled) {
			return;
		}
		action.onSelect();
	}

	/** Runs an action whose hold completed. No click is involved, so there is nothing to keep from the row. */
	protected onHold(action: HubRowAction): void {
		if (action.kind === 'button' && !action.disabled) {
			action.onSelect();
		}
	}
}
