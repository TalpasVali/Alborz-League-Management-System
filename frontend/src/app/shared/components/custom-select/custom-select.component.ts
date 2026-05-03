import {
  Component,
  Input,
  forwardRef,
  signal,
  HostListener,
  ElementRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface SelectOption {
  label: string;
  value: any;
}

@Component({
  selector: 'app-custom-select',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './custom-select.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomSelectComponent),
      multi: true,
    },
  ],
})
export class CustomSelectComponent implements ControlValueAccessor {
  @Input() options: SelectOption[] = [];
  @Input() placeholder = 'Select...';
  @Input() required = false;

  private el = inject(ElementRef);

  isOpen = signal(false);
  selectedOption = signal<SelectOption | null>(null);
  isDisabled = signal(false);
  dropdownStyle = signal<{ top: string; left: string; width: string }>({ top: '0px', left: '0px', width: '0px' });

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.el.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  toggle() {
    if (this.isDisabled()) return;
    if (!this.isOpen()) {
      const rect = this.el.nativeElement.getBoundingClientRect();
      this.dropdownStyle.set({
        top: `${rect.bottom + 4}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
      });
    }
    this.isOpen.update((v) => !v);
  }

  select(option: SelectOption) {
    this.selectedOption.set(option);
    this.isOpen.set(false);
    this.onChange(option.value);
    this.onTouched();
  }

  writeValue(value: any): void {
    const found = this.options.find((o) => o.value === value) ?? null;
    this.selectedOption.set(found);
  }

  registerOnChange(fn: any): void { this.onChange = fn; }
  registerOnTouched(fn: any): void { this.onTouched = fn; }
  setDisabledState(isDisabled: boolean): void { this.isDisabled.set(isDisabled); }
}
