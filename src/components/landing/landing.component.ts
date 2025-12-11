
import { Component, ChangeDetectionStrategy, output } from '@angular/core';

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
})
export class LandingComponent {
  navigateToDashboard = output<'primary' | 'secondary'>();

  onNavigate(type: 'primary' | 'secondary'): void {
    this.navigateToDashboard.emit(type);
  }
}
