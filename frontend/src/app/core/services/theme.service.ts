import { Injectable, signal } from '@angular/core';

export interface PageTheme {
  navBg: string;
  primary: string;
  scrollbarThumb: string;
  scrollbarThumbHover: string;
}

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  pageTheme = signal<PageTheme>({
    navBg: 'rgba(2,6,23,0.92)',
    primary: '#0df259',
    scrollbarThumb: 'rgba(13, 242, 89, 0.9)',
    scrollbarThumbHover: 'rgba(13, 242, 89, 0.9)',
  });

  setTheme(theme: PageTheme): void {
    this.pageTheme.set(theme);
    document.documentElement.style.setProperty(
      '--scrollbar-thumb',
      theme.scrollbarThumb,
    );
    document.documentElement.style.setProperty(
      '--scrollbar-thumb-hover',
      theme.scrollbarThumbHover,
    );
  }
}
