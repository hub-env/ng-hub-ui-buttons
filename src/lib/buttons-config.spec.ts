import { Component, Provider, EnvironmentProviders, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HUB_BUTTONS_CONFIG, provideHubButtons } from './buttons-config';
import { HubButtonComponent } from './components/btn/button.component';
import { HubFabComponent } from './components/fab/fab.component';
import { HubSpeedDialComponent } from './components/speed-dial/speed-dial.component';

@Component({
	standalone: true,
	imports: [HubButtonComponent, HubFabComponent, HubSpeedDialComponent],
	template: `
		<button hubButton id="attribute">Save</button>
		<hub-button id="element">Save</hub-button>
		<button hubButton id="explicit" color="danger">Delete</button>
		<button hubButton id="explicit-primary" [color]="'primary'">Save</button>
		<hub-fab id="fab">+</hub-fab>
		<hub-fab id="fab-explicit" color="success">+</hub-fab>
		<hub-speed-dial id="dial" />
		<hub-speed-dial id="dial-explicit" color="info" />
	`
})
class HostComponent {}

describe('provideHubButtons', () => {
	let fixture: ComponentFixture<HostComponent>;

	function render(providers: (Provider | EnvironmentProviders)[], host: Type<HostComponent> = HostComponent): void {
		TestBed.configureTestingModule({ providers });
		fixture = TestBed.createComponent(host);
		fixture.detectChanges();
	}

	const element = (selector: string): HTMLElement => fixture.nativeElement.querySelector(selector);
	const accent = (selector: string, property: string): string => element(selector).style.getPropertyValue(property);

	it('leaves every default on primary when nothing is configured', () => {
		render([]);

		expect(element('#attribute').classList).toContain('hub-btn-primary');
		expect(element('#element').classList).toContain('hub-btn-primary');
		expect(element('#fab').classList).toContain('hub-fab-primary');
		expect(element('#dial').classList).toContain('hub-speed-dial-primary');
		expect(element('#dial > .hub-fab').classList).toContain('hub-fab-primary');
	});

	it('changes the default of buttons, FAB and speed dial, class and inline accent alike', () => {
		render([provideHubButtons({ color: 'dark' })]);

		for (const id of ['#attribute', '#element']) {
			expect(element(id).classList).toContain('hub-btn-dark');
			expect(element(id).classList).not.toContain('hub-btn-primary');
			expect(accent(id, '--hub-btn-accent')).toContain('--hub-sys-color-dark');
		}
		expect(element('#fab').classList).toContain('hub-fab-dark');
		expect(accent('#fab', '--hub-fab-accent')).toContain('--hub-sys-color-dark');
		expect(element('#dial').classList).toContain('hub-speed-dial-dark');
		expect(element('#dial > .hub-fab').classList).toContain('hub-fab-dark');
		expect(accent('#dial > .hub-fab', '--hub-fab-accent')).toContain('--hub-sys-color-dark');
	});

	it('never overrides a colour written on the instance', () => {
		render([provideHubButtons({ color: 'dark' })]);

		expect(element('#explicit').classList).toContain('hub-btn-danger');
		expect(element('#explicit-primary').classList).toContain('hub-btn-primary');
		expect(element('#fab-explicit').classList).toContain('hub-fab-success');
		expect(element('#dial-explicit').classList).toContain('hub-speed-dial-info');
	});

	it('takes a literal colour, as the input does', () => {
		render([provideHubButtons({ color: '#0f766e' })]);

		expect(accent('#attribute', '--hub-btn-accent')).toBe('#0f766e');
	});

	it('keeps the built-in value for a key that is omitted or undefined', () => {
		TestBed.configureTestingModule({ providers: [provideHubButtons({ color: undefined })] });

		expect(TestBed.inject(HUB_BUTTONS_CONFIG).color).toBe('primary');
	});
});
