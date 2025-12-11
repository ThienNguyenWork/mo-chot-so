
import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { MainContentComponent } from './components/main-content/main-content.component';
import { LandingComponent } from './components/landing/landing.component';
import { SubjectGradebookComponent } from './components/subject-gradebook/subject-gradebook.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SidebarComponent, MainContentComponent, LandingComponent, SubjectGradebookComponent],
})
export class AppComponent {
  sidebarOpen = signal(true);
  currentView = signal<'landing' | 'dashboard'>('landing');
  dashboardType = signal<'primary' | 'secondary'>('primary');
  activeView = signal<string>('subjectGradebook'); // Default to the new feature

  toggleSidebar() {
    this.sidebarOpen.update(open => !open);
  }

  showDashboard(type: 'primary' | 'secondary') {
    this.dashboardType.set(type);
    this.currentView.set('dashboard');
  }

  showLanding() {
    this.currentView.set('landing');
  }

  handleNavigation(viewKey: string): void {
    this.activeView.set(viewKey);
  }
}
