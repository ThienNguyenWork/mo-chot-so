
import { Component, ChangeDetectionStrategy, signal, computed, output, input, OnInit, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UnlockRequest, UnlockRequestService } from '../../services/unlock-request.service';

@Component({
  selector: 'app-main-content',
  templateUrl: './main-content.component.html',
  imports: [FormsModule],
})
export class MainContentComponent implements OnInit {
  toggleSidebar = output();
  navigateToLanding = output();
  dashboardType = input.required<'primary' | 'secondary'>();

  private unlockRequestService = inject(UnlockRequestService);

  viewMode = signal<'subject' | 'conduct' | 'summer'>('subject');
  showHistoryModal = signal(false);
  schoolYear = '2025-2026';

  primaryGrades = ['Khối 1', 'Khối 2', 'Khối 3', 'Khối 4', 'Khối 5'];
  secondaryGrades = ['Khối 6', 'Khối 7', 'Khối 8', 'Khối 9', 'Khối 10', 'Khối 11', 'Khối 12'];

  primarySemesters = ['Giữa học kì 1', 'Cuối học kì 1', 'Giữa học kì 2', 'Cả năm'];
  secondarySemesters = ['Học kì 1', 'Học kì 2', 'Cả năm'];

  classesByGrade = {
    'Khối 1': ['1A1', '1A2', '1B'],
    'Khối 2': ['2A', '2B1', '2B2'],
    'Khối 3': ['3C1', '3C2'],
    'Khối 4': ['4D'],
    'Khối 5': ['5E1', '5E2'],
    'Khối 6': ['6A1', '6A2', '6A3'],
    'Khối 7': ['7B1', '7B2'],
    'Khối 8': ['8C1', '8C2', '8C3'],
    'Khối 9': ['9D1', '9D2'],
    'Khối 10': ['10A1', '10A2', '10A3'],
    'Khối 11': ['11B1', '11B2'],
    'Khối 12': ['12C1', '12C2', '12C3'],
  };

  selectedGrade = signal('');
  selectedSemester = signal('');
  selectedClass = signal('');
  
  // Expose logs for the template
  approvalLogs = this.unlockRequestService.approvalLogs;

  constructor() {
    effect(() => {
      const available = this.availableSemesters();
      const current = this.selectedSemester();
      if (current && available.length > 0 && !available.includes(current)) {
        this.selectedSemester.set(available[0]);
      }
    });
  }

  availableGrades = computed(() => {
    return this.dashboardType() === 'primary' ? this.primaryGrades : this.secondaryGrades;
  });

  availableSemesters = computed(() => {
    const type = this.dashboardType();
    const view = this.viewMode();

    if (view === 'summer') {
      return [];
    }

    if (type === 'primary') {
      return this.primarySemesters;
    } 
    
    if (view === 'subject') {
      return this.secondarySemesters.filter(s => s !== 'Cả năm');
    }
    return this.secondarySemesters;
  });
  
  availableClasses = computed(() => {
    const grade = this.selectedGrade();
    if (!grade) return [];
    return this.classesByGrade[grade as keyof typeof this.classesByGrade] || [];
  });

  ngOnInit() {
    this.selectedGrade.set(this.availableGrades()[0]);
    this.selectedSemester.set(this.availableSemesters()[0]);
    this.selectedClass.set(this.availableClasses()[0]);
  }

  onGradeChange(newGrade: string): void {
    this.selectedGrade.set(newGrade);
    const newClasses = this.availableClasses();
    this.selectedClass.set(newClasses.length > 0 ? newClasses[0] : '');
  }
  
  onSemesterChange(newSemester: string): void {
    this.selectedSemester.set(newSemester);
  }
  
  onClassChange(newClass: string): void {
    this.selectedClass.set(newClass);
  }

  // Filtered requests for each tab
  private allRequests = this.unlockRequestService.requests;

  filteredSubjectRequests = computed(() => {
    const cls = this.selectedClass();
    const sem = this.selectedSemester();
    return this.allRequests().filter(req => 
      req.type === 'subject' &&
      (!cls || req.className === cls) &&
      (!sem || req.semester === sem)
    );
  });
  
  filteredConductRequests = computed(() => {
    const cls = this.selectedClass();
    const sem = this.selectedSemester();
    return this.allRequests().filter(req => 
      req.type === 'conduct' &&
      (!cls || req.className === cls) &&
      (!sem || req.semester === sem)
    );
  });

  filteredSummerRequests = computed(() => {
    const cls = this.selectedClass();
    return this.allRequests().filter(req => 
      req.type === 'summer' &&
      (!cls || req.className === cls)
    );
  });

  // Approval Modal State
  showApprovalModal = signal(false);
  requestToApprove = signal<UnlockRequest | null>(null);
  approvalCommitment = signal(false);

  isApprovalValid = computed(() => this.approvalCommitment());

  openApprovalModal(request: UnlockRequest): void {
    this.requestToApprove.set(request);
    this.showApprovalModal.set(true);
  }

  closeApprovalModal(): void {
    this.showApprovalModal.set(false);
    this.requestToApprove.set(null);
    this.approvalCommitment.set(false);
  }

  confirmApproval(): void {
    if (!this.isApprovalValid() || !this.requestToApprove()) return;

    const request = this.requestToApprove()!;
    this.unlockRequestService.processRequest(request.id, 'approved');

    this.closeApprovalModal();
  }
}
