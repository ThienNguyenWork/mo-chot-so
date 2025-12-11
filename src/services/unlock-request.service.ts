import { Injectable, signal } from '@angular/core';

export interface UnlockRequest {
  id: number;
  requesterName: string;
  requesterId: string;
  className: string;
  subject: string;
  semester: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  type: 'subject' | 'conduct' | 'summer';
}

export type NewUnlockRequest = Omit<UnlockRequest, 'id' | 'status'>;

export interface ApprovalLog {
  id: number;
  approvedAt: Date;
  requesterName: string;
  requesterId: string;
  approverName: string;
  className: string;
  subject: string;
  semester: string;
  reason: string;
}

@Injectable({
  providedIn: 'root',
})
export class UnlockRequestService {
  private nextId = 4;
  readonly requests = signal<UnlockRequest[]>([
    {
      id: 1,
      requesterName: 'GV. Trần Thị Mai',
      requesterId: '012345678910',
      className: '6A1',
      subject: 'Ngữ văn',
      semester: 'Học kì 1',
      reason: 'Cần cập nhật lại điểm kiểm tra giữa kỳ cho em Nguyễn Văn A.',
      status: 'pending',
      type: 'subject',
    },
    {
      id: 2,
      requesterName: 'GVCN. Lê Hoàng',
      requesterId: '023456789101',
      className: '9D1',
      subject: 'Hạnh kiểm',
      semester: 'Cả năm',
      reason: 'Xét lại hạnh kiểm cuối năm cho học sinh Bùi Thị C.',
      status: 'pending',
      type: 'conduct',
    },
    {
      id: 3,
      requesterName: 'GV. Phan Thanh Hùng',
      requesterId: '034567891012',
      className: '7B2',
      subject: 'Ôn tập hè Toán',
      semester: 'Hè',
      reason: 'Mở lại sổ để nhập điểm kiểm tra cuối đợt ôn luyện hè.',
      status: 'pending',
      type: 'summer',
    },
  ]);

  private nextLogId = 1;
  readonly approvalLogs = signal<ApprovalLog[]>([]);

  addRequest(requestData: NewUnlockRequest): void {
    const newRequest: UnlockRequest = {
      ...requestData,
      id: this.nextId++,
      status: 'pending',
    };
    this.requests.update(currentRequests => [...currentRequests, newRequest]);
  }

  processRequest(id: number, status: 'approved' | 'rejected'): void {
    this.requests.update(requests => {
      const newRequests = requests.map(req =>
        req.id === id ? { ...req, status } : req
      );

      if (status === 'approved') {
        const approvedRequest = requests.find(req => req.id === id);
        if (approvedRequest) {
          const newLog: ApprovalLog = {
            id: this.nextLogId++,
            approvedAt: new Date(),
            requesterName: approvedRequest.requesterName,
            requesterId: approvedRequest.requesterId,
            approverName: 'administrator', // Hardcoded admin name
            className: approvedRequest.className,
            subject: approvedRequest.subject,
            semester: approvedRequest.semester,
            reason: approvedRequest.reason,
          };
          this.approvalLogs.update(logs => [newLog, ...logs]); // Add to the top
        }
      }

      return newRequests;
    });
  }
}
