import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { stubBrowserApis } from '../testing/fixtures';
import { App } from './app';

describe('App', () => {
  it('should render the routed page and the toast container', () => {
    stubBrowserApis();
    TestBed.configureTestingModule({ providers: [provideRouter([]), MessageService] });
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('router-outlet')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('p-toast')).not.toBeNull();
  });
});
