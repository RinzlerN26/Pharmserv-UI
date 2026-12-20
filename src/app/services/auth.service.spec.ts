import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(AuthService);
  });

  afterEach(() => sessionStorage.clear());

  it('should read the user id and role from the token', () => {
    const payload = btoa(JSON.stringify({ sub: 'alice', role: 'ADMIN' }));
    service.setToken(`header.${payload}.signature`);

    expect(service.getUserIdFromToken()).toBe('alice');
    expect(service.isAdmin()).toBeTrue();
  });

  it('should not treat a broken token as admin', () => {
    spyOn(console, 'error');

    for (const token of ['broken', 'a.%%%.c']) {
      service.setToken(token);
      expect(service.isAdmin()).toBeFalse();
    }
  });
});
