import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { AppComponent } from './app.component';
import { reducers } from './reducer';
import { SessionService } from './services/session.service';

describe('AppComponent', () => {
  it('should restore the session on start', () => {
    const session = jasmine.createSpyObj('SessionService', ['restoreSession']);
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideStore(reducers),
        { provide: SessionService, useValue: session },
      ],
    });

    TestBed.createComponent(AppComponent);

    expect(session.restoreSession).toHaveBeenCalledTimes(1);
  });
});