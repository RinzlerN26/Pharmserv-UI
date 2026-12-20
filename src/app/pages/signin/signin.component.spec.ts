import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { of, throwError } from 'rxjs';
import { reducers } from '../../reducer';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { SigninComponent } from './signin.component';

describe('SigninComponent', () => {
  let fixture: ComponentFixture<SigninComponent>;
  let authService: AuthService;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    sessionStorage.clear();
    spyOn(window, 'alert');
    router = jasmine.createSpyObj('Router', ['navigate']);
    TestBed.configureTestingModule({
      imports: [SigninComponent],
      providers: [
        provideStore(reducers),
        provideHttpClient(),
        { provide: Router, useValue: router },
        {
          provide: UserService,
          useValue: { getUserDetails: () => of({ userName: 'Alice' }) },
        },
      ],
    });
    authService = TestBed.inject(AuthService);
    fixture = TestBed.createComponent(SigninComponent);
  });

  afterEach(() => sessionStorage.clear());

  function loginAs(role: string) {
    const payload = btoa(JSON.stringify({ sub: 'alice', role }));
    spyOn(authService, 'login').and.returnValue(
      of({ token: `header.${payload}.signature` }),
    );
    fixture.componentInstance.onLogin();
  }

  it('should open the medicine page for a user', () => {
    loginAs('USER');

    expect(sessionStorage.getItem('userId')).toBe('alice');
    expect(router.navigate).toHaveBeenCalledOnceWith(['/pharma']);
  });

  it('should open the admin page for an admin', () => {
    loginAs('ADMIN');

    expect(router.navigate).toHaveBeenCalledOnceWith(['/admin']);
  });

  it('should show the error message from the server', () => {
    spyOn(console, 'error');
    spyOn(authService, 'login').and.returnValue(
      throwError(() => ({ error: { message: 'Invalid credentials.' } })),
    );

    fixture.componentInstance.onLogin();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Invalid credentials.');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
