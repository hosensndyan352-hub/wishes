export type ActiveView = 'main' | 'donor' | 'admin';

export type WishStatus = 'open' | 'partial' | 'fulfilled';

export type WishCategory = 'تعليم' | 'صحة' | 'كسوة' | 'ترفيه' | 'تقنية';

export interface Wish {
  id: string;
  orphanName: string;
  age: number;
  city: string;
  category: WishCategory;
  title: string;
  details: string;
  estimatedCost: number;
  paidAmount: number;
  expectedDate: string;
  isUrgent: boolean;
  status: WishStatus;
  fulfilledByDonorName?: string;
  assignedDrawingId?: string;
  thankYouNote?: string;
}

export interface OrphanDrawing {
  id: string;
  title: string;
  orphanName: string;
  age: number;
  imageUrl: string;
  defaultNote: string;
}

export interface TransferSource {
  id: string;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  iban: string;
  isActive: boolean;
  notes?: string;
}

export type TransferMethod = 'financial' | 'in-kind';
export type TransferStatus = 'completed' | 'scheduled' | 'pending_review';

export interface TransferRecord {
  id: string;
  wishId: string;
  wishTitle: string;
  orphanName: string;
  donorName: string;
  donorEmail: string;
  method: TransferMethod;
  amount: number;
  sourceName: string;
  date: string;
  status: TransferStatus;
  notes?: string;
}

export interface OrphanRecord {
  id: string;
  name: string;
  age: number;
  city: string;
  branchName: string;
  registeredAt: string;
}

export interface DonorUser {
  id: string;
  name: string;
  email: string;
  backupPhone?: string;
  verified: boolean;
  joinedAt: string;
  totalContributed: number;
  fulfilledCount: number;
}
