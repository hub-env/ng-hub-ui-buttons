import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { HubDropdownDirective } from '../directives/dropdown.directive';

import { HubActionsCellComponent } from './actions-cell.component';
import { HubActionsCellConfig, HubRowButtonAction } from './actions.types';

@Component({
	standalone: true,
	imports: [HubActionsCellComponent],
	template: `<hub-actions-cell [config]="config()" />`
})
class Host {
	readonly config = signal<HubActionsCellConfig>({ actions: [] });
}

/**
 * On a narrow table the host asks for one ⋮ trigger instead of a line of icon buttons, so a row
 * of four actions stops pushing the table sideways. Without the flag the cell is what it was.
 */
describe('actions cell folded behind one trigger', () => {
	let fixture: ComponentFixture<Host>;
	const el = () => fixture.nativeElement as HTMLElement;
	const trigger = () => el().querySelector('.hub-actions-cell__more') as HTMLButtonElement;
	const entries = () => Array.from(document.querySelectorAll('hub-dropdown-item'));
	const labels = () => entries().map((entry) => entry.textContent?.trim());

	const button = (
		label: string,
		extra: Partial<HubRowButtonAction> = {},
		onSelect: () => void = () => undefined
	): HubRowButtonAction => ({ kind: 'button', icon: 'i-x', label, disabled: false, onSelect, ...extra });

	const open = (config: HubActionsCellConfig) => {
		fixture.componentInstance.config.set(config);
		fixture.detectChanges();
		trigger().click();
		fixture.detectChanges();
	};

	beforeEach(async () => {
		await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
		fixture = TestBed.createComponent(Host);
	});

	afterEach(() => fixture.destroy());

	it('draws one trigger instead of the actions, named by moreLabel', () => {
		fixture.componentInstance.config.set({
			actions: [button('Edit'), button('Delete')],
			collapsed: true,
			moreLabel: 'Más acciones'
		});
		fixture.detectChanges();

		expect(el().querySelectorAll('button').length).toBe(1);
		expect(trigger().getAttribute('aria-label')).toBe('Más acciones');
		expect(trigger().getAttribute('title')).toBe('Más acciones');
	});

	it('falls back to «More actions» when no label is given', () => {
		fixture.componentInstance.config.set({ actions: [button('Edit'), button('Delete')], collapsed: true });
		fixture.detectChanges();

		expect(trigger().getAttribute('aria-label')).toBe('More actions');
	});

	it('lists the loose buttons as entries, in order, and runs the chosen one', () => {
		const ran: string[] = [];
		open({
			actions: [button('Edit', {}, () => ran.push('edit')), button('Delete', {}, () => ran.push('delete'))],
			collapsed: true
		});

		expect(labels()).toEqual(['Edit', 'Delete']);

		(entries()[1].querySelector('button') as HTMLElement).click();
		expect(ran).toEqual(['delete']);
	});

	it('turns each menu into a group after a divider', () => {
		open({
			actions: [
				button('Edit'),
				{
					kind: 'menu',
					icon: 'i-dots',
					disabled: false,
					items: [{ label: 'Archive', disabled: false, onSelect: () => undefined }]
				},
				button('Delete')
			],
			collapsed: true
		});

		expect(labels()).toEqual(['Edit', 'Archive', 'Delete']);
		expect(document.querySelectorAll('hub-dropdown-divider').length).toBe(2);
	});

	it('keeps the danger colour and the refusal of an entry', () => {
		open({
			actions: [button('Delete', { color: 'danger' }), button('Locked', { disabled: true })],
			collapsed: true
		});

		const [danger, locked] = entries() as HTMLElement[];
		expect(danger.classList.contains('hub-dropdown-item-danger')).toBe(true);
		expect(locked.classList.contains('hub-dropdown-item-disabled')).toBe(true);
	});

	it('opens the folded menu from its end edge by default and honours a requested placement', () => {
		fixture.componentInstance.config.set({ actions: [button('Edit'), button('Delete')], collapsed: true });
		fixture.detectChanges();
		const dropdown = fixture.debugElement.query(By.directive(HubDropdownDirective)).injector.get(HubDropdownDirective);
		expect(dropdown.placement()).toBe('bottom-end');

		fixture.componentInstance.config.set({
			actions: [button('Edit'), button('Delete')],
			collapsed: true,
			placement: 'bottom-start'
		});
		fixture.detectChanges();
		expect(dropdown.placement()).toBe('bottom-start');
	});

	it('does not click the row it sits in', () => {
		let rowClicks = 0;
		el().addEventListener('click', () => rowClicks++);
		fixture.componentInstance.config.set({ actions: [button('Edit'), button('Delete')], collapsed: true });
		fixture.detectChanges();

		trigger().click();

		expect(rowClicks).toBe(0);
	});

	it('draws every action as before without collapsed', () => {
		fixture.componentInstance.config.set({ actions: [button('Edit'), button('Delete'), button('Share')] });
		fixture.detectChanges();

		expect(trigger()).toBeNull();
		expect(el().querySelectorAll('button').length).toBe(3);
	});
});
