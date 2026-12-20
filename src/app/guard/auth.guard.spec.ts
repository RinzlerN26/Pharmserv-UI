import { TestBed } from '@angular/core/testing';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { adminGuard } from './admin.guard';
import { authGuard } from './auth.guard';
import { userGuard } from './user.guard';

describe('route guards', () => {
  let router: jasmine.SpyObj<Router>;

  function run(guard: CanActivateFn, signedIn: boolean, admin: boolean) {
    router = jasmine.createSpyObj('Router', ['navigate']);
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: router },
        {
          provide: AuthService,
          useValue: { isAuthenticated: () => signedIn, isAdmin: () => admin },
        },
      ],
    });
    return TestBed.runInInjectionContext(() => guard({} as any, {} as any));
  }

  it('should send signed out visitors to sign in', () => {
    for (const guard of [authGuard, adminGuard, userGuard]) {
      expect(run(guard, false, false)).toBeFalse();
      expect(router.navigate).toHaveBeenCalledWith(['/signin']);
      TestBed.resetTestingModule();
    }
  });

  it('should keep users out of the admin page', () => {
    expect(run(adminGuard, true, false)).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/pharma']);
  });

  it('should send admins from the medicine page to the admin page', () => {
    expect(run(userGuard, true, true)).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/admin']);
  });

  it('should let the right role in', () => {
    expect(run(adminGuard, true, true)).toBeTrue();
    TestBed.resetTestingModule();
    expect(run(userGuard, true, false)).toBeTrue();
  });
});
