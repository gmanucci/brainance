import { Component, ElementRef, HostListener, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Navbar } from '../navbar/navbar';
import { Sidebar } from '../sidebar/sidebar';
import { SidebarService } from '../../core/services/sidebar.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Navbar, Sidebar],
  templateUrl: './shell.html',
})
export class Shell {
  readonly sidebarService = inject(SidebarService);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    // On small screens, reveal the page the user just picked from the menu.
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        if (this.sidebarService.coversContent()) this.closeSidebarAndFocusMain();
      });
  }

  /** Handled in script because `<base href="/">` would resolve "#conteudo" to the home page. */
  skipToContent(event: Event): void {
    event.preventDefault();
    if (this.sidebarService.coversContent()) {
      this.closeSidebarAndFocusMain();
    } else {
      this.main().nativeElement.focus();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (!this.sidebarService.coversContent()) return;
    this.sidebarService.close();
    document.getElementById('sidebar-toggle')?.focus();
  }

  private closeSidebarAndFocusMain(): void {
    this.sidebarService.close();
    // Wait for the binding to lift `inert`; an inert element cannot take focus.
    setTimeout(() => this.main().nativeElement.focus({ preventScroll: true }));
  }
}
