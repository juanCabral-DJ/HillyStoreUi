import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { apiError } from '../../../testing/fixtures';
import { ApiClient } from '../api/api.client';
import { DEFAULT_STORE_SETTINGS, SettingsService } from './settings.service';

describe('SettingsService', () => {
  const getSettings = vi.fn();
  let service: SettingsService;

  beforeEach(() => {
    getSettings.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: ApiClient, useValue: { getSettings } }],
    });
    service = TestBed.inject(SettingsService);
  });

  it('should expose the hours configured in the panel', () => {
    getSettings.mockReturnValue(
      of({ ...DEFAULT_STORE_SETTINGS, opensAt: '08:00', closesAt: '18:30' }),
    );
    service.load().subscribe();
    expect(service.hoursRange()).toBe('8:00 a.m. – 6:30 p.m.');
  });
  it('should ask the API only once', () => {
    getSettings.mockReturnValue(of(DEFAULT_STORE_SETTINGS));
    service.load().subscribe();
    service.load().subscribe();
    expect(getSettings).toHaveBeenCalledTimes(1);
  });

  it('should keep defaults when the API fails and retry on the next load', () => {
    getSettings.mockReturnValueOnce(throwError(() => apiError(500)));
    service.load().subscribe();
    expect(service.settings()).toEqual(DEFAULT_STORE_SETTINGS);
    expect(service.loading()).toBe(false);

    getSettings.mockReturnValueOnce(of({ ...DEFAULT_STORE_SETTINGS, depositPercentage: 30 }));
    service.load().subscribe();
    expect(service.depositPercentage()).toBe(30);
  });
});
