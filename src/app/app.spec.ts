import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { ToastService } from './core/services/toast.service';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the storefront shell: brand, search and bag', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.brand__name')?.textContent).toContain('Northwave');
    expect(element.querySelector('input[type="search"]')).toBeTruthy();
    expect(element.querySelector('a.hdr__cart')).toBeTruthy();
    expect(element.querySelector('app-footer')).toBeTruthy();
  });

  it('shows a toast only while the toast service holds a message', async () => {
    const fixture = TestBed.createComponent(App);
    const toast = TestBed.inject(ToastService);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.toast')).toBeNull();

    toast.show('Added to bag');
    await fixture.whenStable();
    expect(element.querySelector('.toast')?.textContent).toContain('Added to bag');

    toast.dismiss();
    await fixture.whenStable();
    expect(element.querySelector('.toast')).toBeNull();
  });
});
