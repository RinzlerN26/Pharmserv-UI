import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MedicineService } from './medicine.service';

describe('MedicineService', () => {
  it('should send the page, size and search text', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const service = TestBed.inject(MedicineService);
    const server = TestBed.inject(HttpTestingController);

    service.getMedicines(2, 10, 'para').subscribe();

    const { request } = server.expectOne((sent) =>
      sent.url.endsWith('/medicines'),
    );
    expect(request.params.toString()).toBe('page=2&size=10&search=para');
  });
});
