import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminFieldsComponent } from './admin-fields.component';

describe('AdminFieldsComponent', () => {
  let component: AdminFieldsComponent;
  let fixture: ComponentFixture<AdminFieldsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminFieldsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminFieldsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
