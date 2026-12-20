import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { reducers } from '../../reducer';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  it('should open the medicine page from the start button', () => {
    const router = jasmine.createSpyObj('Router', ['navigate']);
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideStore(reducers),
        { provide: Router, useValue: router },
      ],
    });
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.start-text').click();

    expect(router.navigate).toHaveBeenCalledWith(['/pharma']);
  });
});
