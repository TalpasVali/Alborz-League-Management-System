import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSanctionsComponent } from './admin-sanctions.component';

describe('AdminSanctionsComponent', () => {
  let component: AdminSanctionsComponent;
  let fixture: ComponentFixture<AdminSanctionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSanctionsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminSanctionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
