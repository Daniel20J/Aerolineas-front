import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, MatSidenavModule, SidebarComponent, NavbarComponent],
  template: `
    <mat-sidenav-container class="shell-container">
      <mat-sidenav
        #sidenav
        [mode]="isMobile() ? 'over' : 'side'"
        [opened]="!isMobile()"
        class="sidenav">
        <app-sidebar (menuClick)="isMobile() && sidenav.close()"/>
      </mat-sidenav>

      <mat-sidenav-content class="main-content">
        <app-navbar (menuToggle)="sidenav.toggle()"/>
        <div class="page-wrapper">
          <router-outlet/>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .shell-container { height: 100vh; }
    .sidenav {
      width: var(--sidebar-width);
      background: var(--sidebar-bg);
      border-right: none;
    }
    .main-content { display: flex; flex-direction: column; }
    .page-wrapper {
      flex: 1;
      overflow-y: auto;
      background: var(--bg-primary);
      padding: 0;
    }
  `]
})
export class ShellComponent {
  isMobile = signal(false);

  constructor(breakpoint: BreakpointObserver) {
    breakpoint.observe([Breakpoints.Handset]).subscribe(result => {
      this.isMobile.set(result.matches);
    });
  }
}
