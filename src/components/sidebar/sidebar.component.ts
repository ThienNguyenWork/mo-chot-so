
import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';

interface NavItem {
  icon: string;
  label: string;
  key: string;
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  imports: [],
})
export class SidebarComponent {
  isOpen = input.required<boolean>();
  activeView = input.required<string>();
  navigate = output<string>();

  navItems: NavItem[] = [
    { icon: '📄', label: 'Nhập/Xuất điểm hàng loạt', key: 'importExport' },
    { icon: '📚', label: 'Quản lý theo bộ môn', key: 'subjectGradebook' },
    { icon: '🏫', label: 'Quản lý theo lớp học', key: 'classManagement' },
    { icon: '📖', label: 'Ôn luyện lại trong hè', key: 'summerReview' },
    { icon: '🔑', label: 'Mở chốt sổ', key: 'recordFinalization' },
  ];

  onNavigate(key: string) {
    this.navigate.emit(key);
  }
}
