import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [CommonModule],
  host: { style: 'display:block;width:100%;height:100%' },
  template: `
    @if (imageUrl) {
      <img
        [src]="imageUrl"
        [alt]="name"
        class="w-full h-full"
        [class.object-cover]="objectFit === 'cover'"
        [class.object-contain]="objectFit === 'contain'"
        (error)="onError()"
      />
    } @else {
      <div
        class="w-full h-full flex items-center justify-center font-black uppercase select-none"
        [style.background-color]="bgColor"
        [style.color]="textColor"
        [style.font-size]="fontSize"
      >
        {{ initials }}
      </div>
    }
  `,
})
export class AvatarComponent implements OnChanges {
  @Input() imageUrl?: string | null;
  @Input({ required: true }) name = '';
  @Input() fontSize = '1rem';
  /** 'cover' for player photos, 'contain' for team logos */
  @Input() objectFit: 'cover' | 'contain' = 'cover';

  initials = '';
  bgColor = '';
  textColor = '';

  private static readonly PALETTE: [string, string][] = [
    ['#4f7942', '#d4f5a0'],
    ['#7b5ea7', '#e8d5ff'],
    ['#c0622a', '#ffd9b3'],
    ['#2a7fa8', '#b3e4ff'],
    ['#a85c2a', '#ffe4b3'],
    ['#2a8a6e', '#b3ffe8'],
    ['#8a2a5c', '#ffb3d9'],
    ['#5c6e2a', '#e4ffb3'],
    ['#2a5c8a', '#b3d9ff'],
    ['#8a6e2a', '#fff4b3'],
  ];

  ngOnChanges(): void {
    this.initials = this.buildInitials(this.name);
    const [bg, fg] = AvatarComponent.PALETTE[this.hashIndex(this.name)];
    this.bgColor = bg;
    this.textColor = fg;
  }

  onError(): void {
    this.imageUrl = null;
  }

  private buildInitials(name: string): string {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2);
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  private hashIndex(name: string): number {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = (hash * 31 + name.charCodeAt(i)) & 0xffffffff;
    }
    return Math.abs(hash) % AvatarComponent.PALETTE.length;
  }
}
