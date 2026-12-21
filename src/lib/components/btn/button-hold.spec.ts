import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HubButtonComponent } from './button.component';

@Component({
	standalone: true,
	imports: [HubButtonComponent],
	template: `
		<button
			hubButton
			color="danger"
			[holdToConfirm]="hold()"
			[holdDuration]="400"
			holdLabel="Mantén pulsado"
			[disabled]="disabled()"
			(click)="clicks = clicks + 1"
			(holdConfirmed)="confirmed = confirmed + 1"
		>
			Delete
		</button>
		<hub-button holdToConfirm [holdDuration]="400" (holdConfirmed)="elementConfirmed = elementConfirmed + 1"
			>Remove</hub-button
		>
	`
})
class HostComponent {
	readonly hold = signal(true);
	readonly disabled = signal(false);
	clicks = 0;
	confirmed = 0;
	elementConfirmed = 0;
}

describe('HubButtonComponent hold to confirm', () => {
	let fixture: ComponentFixture<HostComponent>;
	let host: HostComponent;
	let button: HTMLElement;
	let element: HTMLElement;

	const pointer = (el: HTMLElement, type: string) => el.dispatchEvent(new MouseEvent(type, { button: 0, bubbles: true }));
	const key = (el: HTMLElement, type: 'keydown' | 'keyup', k: string, repeat = false) =>
		el.dispatchEvent(new KeyboardEvent(type, { key: k, repeat, bubbles: true, cancelable: true }));

	beforeEach(async () => {
		vi.useFakeTimers();
		await TestBed.configureTestingModule({}).compileComponents();
		fixture = TestBed.createComponent(HostComponent);
		host = fixture.componentInstance;
		fixture.detectChanges();
		button = fixture.nativeElement.querySelector('button');
		element = fixture.nativeElement.querySelector('hub-button');
	});

	afterEach(() => {
		vi.useRealTimers();
		document.body.querySelectorAll('[aria-live="polite"]').forEach((node) => node.remove());
	});

	it('fires holdConfirmed once, only when the whole hold has passed', () => {
		pointer(button, 'pointerdown');
		fixture.detectChanges();

		expect(button.classList).toContain('hub-btn-holding');
		vi.advanceTimersByTime(399);
		expect(host.confirmed).toBe(0);

		vi.advanceTimersByTime(1);
		fixture.detectChanges();

		expect(host.confirmed).toBe(1);
		expect(button.classList).not.toContain('hub-btn-holding');
		vi.advanceTimersByTime(2000);
		expect(host.confirmed).toBe(1);
	});

	it('cancels and empties the fill when released early', () => {
		pointer(button, 'pointerdown');
		vi.advanceTimersByTime(200);
		pointer(button, 'pointerup');
		fixture.detectChanges();
		vi.advanceTimersByTime(1000);

		expect(host.confirmed).toBe(0);
		expect(button.classList).not.toContain('hub-btn-holding');
	});

	it.each(['pointerleave', 'pointercancel', 'blur'])('cancels on %s', (type) => {
		pointer(button, 'pointerdown');
		vi.advanceTimersByTime(200);
		button.dispatchEvent(new Event(type));
		vi.advanceTimersByTime(1000);

		expect(host.confirmed).toBe(0);
	});

	it('never fires the ordinary click while it asks for a hold, and does again once it stops', () => {
		button.click();
		expect(host.clicks).toBe(0);

		host.hold.set(false);
		fixture.detectChanges();
		button.click();

		expect(host.clicks).toBe(1);
	});

	it('is held with Space or Enter, ignores key repeat and cancels on release', () => {
		key(button, 'keydown', ' ');
		key(button, 'keydown', ' ', true);
		vi.advanceTimersByTime(200);
		key(button, 'keyup', ' ');
		vi.advanceTimersByTime(1000);
		expect(host.confirmed).toBe(0);

		key(button, 'keydown', 'Enter');
		key(button, 'keydown', 'Enter', true);
		vi.advanceTimersByTime(400);
		expect(host.confirmed).toBe(1);
	});

	it('holds the element form with the keyboard too, instead of clicking', () => {
		key(element, 'keydown', ' ');
		vi.advanceTimersByTime(400);

		expect(host.elementConfirmed).toBe(1);
	});

	it('does not start while disabled', () => {
		host.disabled.set(true);
		fixture.detectChanges();
		pointer(button, 'pointerdown');
		vi.advanceTimersByTime(1000);

		expect(host.confirmed).toBe(0);
	});

	it('describes the hold with the translated label and hands the duration to the stylesheet', () => {
		expect(button.getAttribute('aria-description')).toBe('Mantén pulsado');
		expect(button.style.getPropertyValue('--hub-button-hold-duration')).toBe('400ms');

		host.hold.set(false);
		fixture.detectChanges();

		expect(button.hasAttribute('aria-description')).toBe(false);
	});

	it('announces each quarter once, not every frame', () => {
		pointer(button, 'pointerdown');
		const region = () => document.body.querySelector('[aria-live="polite"]')?.textContent;

		vi.advanceTimersByTime(100);
		expect(region()).toBe('25%');
		vi.advanceTimersByTime(100);
		expect(region()).toBe('50%');
		pointer(button, 'pointerup');
		expect(region()).toBe('');
	});
});
