import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { stubBrowserApis } from '../../../testing/fixtures';
import { routes } from '../../app.routes';
import { AuthService } from '../../core/auth';
import { ADMIN_NAV } from './admin-nav';
import { AdminShellComponent } from './admin-shell.component';

@Component({ template: '' })
class EmptyPage {}

describe('AdminShellComponent', () => {
  const logout = vi.fn();

  async function create(url: string) {
    stubBrowserApis();
    logout.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: EmptyPage }]),
        {
          provide: AuthService,
          useValue: { user: signal({ id: 1, email: 'ana@test.com', displayName: '' }), logout },
        },
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    const fixture = TestBed.createComponent(AdminShellComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    return {
      root,
      openGroups: () =>
        [...root.querySelectorAll('details[open] summary')].map((s) => s.textContent?.trim()),
      isOpen: () => root.querySelector('.hs-sidebar--open') !== null,
      click: async (selector: string) => {
        root.querySelector<HTMLElement>(selector)!.click();
        await fixture.whenStable();
      },
      press: async (key: string) => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key }));
        await fixture.whenStable();
      },
      navigate: async (to: string) => {
        await TestBed.inject(Router).navigateByUrl(to);
        await fixture.whenStable();
      },
    };
  }

  it('should unfold the group of the current page and follow the navigation', async () => {
    const { openGroups, navigate, root } = await create('/admin/categorias');
    expect(openGroups()).toEqual(['Inventario']);
    await navigate('/admin/faqs');
    expect(openGroups()).toEqual(['Configuración']);
    expect(root.querySelector('[aria-current=page]')?.textContent).toContain(
      'Preguntas frecuentes',
    );
  });
  it('should open the phone menu and close it after choosing a page', async () => {
    const { click, isOpen } = await create('/admin/categorias');
    await click('[aria-label="Abrir menú"]');
    expect(isOpen()).toBe(true);
    await click('details[open] a');
    expect(isOpen()).toBe(false);
  });

  it('should close the phone menu with Escape or by touching outside', async () => {
    const { click, isOpen, press } = await create('/admin/categorias');
    await click('[aria-label="Abrir menú"]');
    await press('Escape');
    expect(isOpen()).toBe(false);
    await click('[aria-label="Abrir menú"]');
    await click('.hs-backdrop');
    expect(isOpen()).toBe(false);
  });
  it('should show the email when the account has no name, and log out', async () => {
    const { root, click } = await create('/admin/categorias');
    expect(root.querySelector('.hs-sidebar small')?.textContent).toBe('ana@test.com');
    await click('.hs-sidebar__footer button:last-child');
    expect(logout).toHaveBeenCalledTimes(1);
  });
  it('should only link to pages that exist', () => {
    const pages = routes.find((r) => r.path === 'admin')!.children!.map((r) => `/admin/${r.path}`);
    const links = ADMIN_NAV.flatMap((g) => g.items.map((i) => i.routerLink));
    expect(links.filter((link) => !pages.includes(link))).toEqual([]);
  });
});
