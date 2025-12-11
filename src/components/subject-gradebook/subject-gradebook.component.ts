
import { Component, ChangeDetectionStrategy, signal, computed, output, input, OnInit, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UnlockRequestService } from '../../services/unlock-request.service';

interface StudentScore {
  id: number;
  studentId: string;
  name: string;
  kt_tx_1: number | string | null;
  kt_tx_2: number | string | null;
  kt_tx_3: number | string | null;
  kt_tx_4: number | string | null;
  kt_gk: number | string | null;
  kt_ck: number | string | null;
  diem_tb: number | string | null;
  ghi_chu: string;
}

@Component({
  selector: 'app-subject-gradebook',
  templateUrl: './subject-gradebook.component.html',
  imports: [FormsModule],
})
export class SubjectGradebookComponent implements OnInit {
  toggleSidebar = output();
  navigateToLanding = output();
  dashboardType = input.required<'primary' | 'secondary'>();
  
  private unlockRequestService = inject(UnlockRequestService);

  schoolYear = '2025-2026';
  
  primaryGrades = ['Khối 1', 'Khối 2', 'Khối 3', 'Khối 4', 'Khối 5'];
  secondaryGrades = ['Khối 6', 'Khối 7', 'Khối 8', 'Khối 9', 'Khối 10', 'Khối 11', 'Khối 12'];
  
  primarySemesters = ['Giữa học kì 1', 'Cuối học kì 1', 'Giữa học kì 2', 'Cả năm'];
  secondarySemesters = ['Học kì 1', 'Học kì 2', 'Cả năm'];
  
  subjects = ['Ngữ văn', 'Toán', 'Vật lí', 'Hóa học', 'Khoa học tự nhiên', 'Lịch sử và Địa lí', 'Tiếng Việt'];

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
  selectedSubject = signal('');

  isLocked = signal(false);
  studentScores = signal<StudentScore[]>([
    { id: 1, studentId: '079312084216', name: 'Đỗ Mai Anh', kt_tx_1: null, kt_tx_2: null, kt_tx_3: 7, kt_tx_4: null, kt_gk: 9, kt_ck: 9, diem_tb: 8.7, ghi_chu: 'Hay' },
    { id: 2, studentId: '079312083610', name: 'Phạm Ngọc Ánh', kt_tx_1: 8, kt_tx_2: 9, kt_tx_3: 8, kt_tx_4: null, kt_gk: 8, kt_ck: 9, diem_tb: 8.5, ghi_chu: '' },
    { id: 3, studentId: '052183300300', name: 'Hoàng Thu Hằng', kt_tx_1: 7, kt_tx_2: 7, kt_tx_3: 8, kt_tx_4: null, kt_gk: 7, kt_ck: 8, diem_tb: 7.5, ghi_chu: '' },
    { id: 4, studentId: '079212131254', name: 'Lê Văn Hoàng', kt_tx_1: null, kt_tx_2: null, kt_tx_3: null, kt_tx_4: null, kt_gk: null, kt_ck: null, diem_tb: null, ghi_chu: '' },
    { id: 5, studentId: '025867654321', name: 'Trần Thị Mai Hương', kt_tx_1: null, kt_tx_2: null, kt_tx_3: null, kt_tx_4: null, kt_gk: null, kt_ck: null, diem_tb: null, ghi_chu: '' },
    { id: 6, studentId: '030041253521', name: 'Hoàng Ngọc Thiện', kt_tx_1: null, kt_tx_2: null, kt_tx_3: null, kt_tx_4: null, kt_gk: null, kt_ck: null, diem_tb: null, ghi_chu: '' },
    { id: 7, studentId: '030041253611', name: 'Nguyễn Minh Toàn', kt_tx_1: null, kt_tx_2: null, kt_tx_3: null, kt_tx_4: null, kt_gk: null, kt_ck: null, diem_tb: null, ghi_chu: '' },
    { id: 8, studentId: '079212023614', name: 'Vũ Thanh Tùng', kt_tx_1: null, kt_tx_2: null, kt_tx_3: null, kt_tx_4: null, kt_gk: null, kt_ck: null, diem_tb: null, ghi_chu: '' },
  ]);

  // Unlock Request Modal state
  showUnlockRequestModal = signal(false);
  unlockReason = signal('');
  unlockResponsibilityAccepted = signal(false);
  
  // Incomplete Data Warning Modal state
  showIncompleteDataWarning = signal(false);
  studentsWithMissingData = signal<StudentScore[]>([]);
  incompleteDataResponsibilityAccepted = signal(false);

  isUnlockRequestValid = computed(() => {
    return this.unlockReason().trim() !== '' && this.unlockResponsibilityAccepted();
  });

  hasPendingRequest = computed(() => {
    const requests = this.unlockRequestService.requests();
    const currentClass = this.selectedClass();
    const currentSemester = this.selectedSemester();
    const currentSubject = this.selectedSubject();
    
    return requests.some(r => 
      r.className === currentClass &&
      r.subject === currentSubject &&
      r.semester === currentSemester &&
      r.status === 'pending'
    );
  });

  constructor() {
    effect(() => {
      const available = this.availableSemesters();
      const current = this.selectedSemester();
      if (current && available.length > 0 && !available.includes(current)) {
        this.selectedSemester.set(available[0]);
      }
    });

    effect(() => {
        this.selectedClass();
        this.selectedSemester();
        this.selectedGrade();
        this.selectedSubject();
        const approvedRequest = this.unlockRequestService.requests().find(r => 
            r.className === this.selectedClass() &&
            r.subject === this.selectedSubject() &&
            r.semester === this.selectedSemester() &&
            r.status === 'approved'
        );
        if(approvedRequest) {
            this.isLocked.set(false);
        } else if (!this.hasPendingRequest()) {
             this.isLocked.set(false);
        }
    });
  }

  availableGrades = computed(() => {
    return this.dashboardType() === 'primary' ? this.primaryGrades : this.secondaryGrades;
  });

  availableSemesters = computed(() => {
    const type = this.dashboardType();
    if (type === 'primary') {
      return this.primarySemesters;
    } 
    return this.secondarySemesters.filter(s => s !== 'Cả năm');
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
    this.selectedSubject.set(this.subjects[0]);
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
  
  onSubjectChange(newSubject: string): void {
    this.selectedSubject.set(newSubject);
  }

  lockGradebook(): void {
    const missing = this.studentScores().filter(s => s.diem_tb === null || s.diem_tb === '');
    if (missing.length > 0) {
      this.studentsWithMissingData.set(missing);
      this.showIncompleteDataWarning.set(true);
    } else {
      this.isLocked.set(true);
    }
  }

  forceLockGradebook(): void {
    if (this.incompleteDataResponsibilityAccepted()) {
      this.isLocked.set(true);
      this.closeIncompleteDataWarning();
    }
  }

  closeIncompleteDataWarning(): void {
    this.showIncompleteDataWarning.set(false);
    this.studentsWithMissingData.set([]);
    this.incompleteDataResponsibilityAccepted.set(false);
  }

  saveScores(): void {
    console.log('Saving scores:', this.studentScores());
  }

  openUnlockRequestModal(): void {
    this.showUnlockRequestModal.set(true);
  }

  closeUnlockRequestModal(): void {
    this.showUnlockRequestModal.set(false);
    this.unlockReason.set('');
    this.unlockResponsibilityAccepted.set(false);
  }

  submitUnlockRequest(): void {
    if (this.isUnlockRequestValid()) {
      this.unlockRequestService.addRequest({
          requesterName: 'GV. Nguyễn Thị Bích',
          requesterId: '034123456789',
          className: this.selectedClass(),
          subject: this.selectedSubject(),
          semester: this.selectedSemester(),
          reason: this.unlockReason(),
          type: 'subject'
      });
      this.closeUnlockRequestModal();
    }
  }
}
