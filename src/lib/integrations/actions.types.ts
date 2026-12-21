/**
 * Framework-neutral description of one table row's actions.
 *
 * The shape mirrors (structurally) the contract other ng-hub-ui libraries expose for
 * optional action hosting — `ng-hub-ui-paginable`'s `HubPaginableActionsAdapter` — so
 * this adapter can be wired into them without either package importing the other. It is
 * the same arrangement `hubFormControlAdapter` already uses for the table's inputs.
 *
 * Everything here is already resolved for the row: no predicates, no streams. A host
 * library that lets consumers write those resolves them before describing the cell.
 */

/** Where a menu panel opens relative to its trigger. */
export type HubRowMenuPlacement = 'top-start' | 'top' | 'top-end' | 'start' | 'end' | 'bottom-start' | 'bottom' | 'bottom-end';

/** One thing a person can do to a row. */
export interface HubRowActionItem {
	icon?: string;
	label?: string;
	tooltip?: string;
	variant?: string;
	color?: string;
	/** Drawn and refused — not absent. An absence cannot say «not right now». */
	disabled: boolean;
	onSelect: () => void;
}

export interface HubRowButtonAction extends HubRowActionItem {
	kind: 'button';
	/**
	 * Asks for a press and hold before `onSelect` runs, for actions such as deleting. Only the
	 * button drawn in the row holds; once the actions fold behind the ⋮ trigger, the entry runs
	 * on a plain click.
	 */
	holdToConfirm?: boolean;
	/** Instruction announced with a hold-to-confirm button, already translated. */
	holdLabel?: string;
}

export interface HubRowMenuAction extends Omit<HubRowActionItem, 'onSelect'> {
	kind: 'menu';
	placement?: HubRowMenuPlacement;
	items: ReadonlyArray<HubRowActionItem>;
}

export type HubRowAction = HubRowButtonAction | HubRowMenuAction;

export interface HubActionsCellConfig {
	actions: ReadonlyArray<HubRowAction>;
	/**
	 * The host is narrow and asks for every action behind one ⋮ trigger. Buttons become entries of
	 * its menu, and each menu becomes a group of entries after a divider.
	 */
	collapsed?: boolean;
	/** Accessible name and tooltip of that trigger, already translated. Defaults to «More actions». */
	moreLabel?: string;
	/** Where the folded menu opens. Defaults to `bottom-end`; a trigger at the start of a bar asks for `bottom-start`. */
	placement?: HubRowMenuPlacement;
}

/** Live handle to the actions created by {@link hubActionsAdapter}. */
export interface HubActionsHandle {
	update(config: HubActionsCellConfig): void;
	destroy(): void;
}

/** What a host library injects to have its row actions drawn by this library. */
export interface HubActionsAdapter {
	create(container: unknown, config: HubActionsCellConfig): HubActionsHandle;
}
