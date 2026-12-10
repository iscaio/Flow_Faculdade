export type DocumentType = 'CPF' | 'CNPJ';
export type ContractStatus = 'RASCUNHO' | 'ENVIADO' | 'ASSINADO' | 'CANCELADO';

export interface ApiError {
  code: string;
  message: string;
  rule?: string;
  fields?: { field: string; message: string }[];
  timestamp?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Client {
  id: number;
  name: string;
  documentType: DocumentType;
  document: string;
  email?: string;
  phone?: string;
  address?: string;
  active: boolean;
  createdAt: string;
}

export interface ClientRequest {
  name: string;
  documentType: DocumentType;
  document: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface Contract {
  id: number;
  code: string;
  clientId: number;
  clientName: string;
  clientDocument: string;
  templateCode: string;
  title: string;
  serviceDescription: string;
  amount: string;
  startDate: string;
  endDate: string;
  paymentTerms?: string;
  status: ContractStatus;
  signedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  createdAt: string;
  editable: boolean;
  deletable: boolean;
}

export interface ContractRequest {
  clientId: number;
  templateCode: string;
  title: string;
  serviceDescription: string;
  amount: string;
  startDate: string;
  endDate: string;
  paymentTerms?: string;
}

export interface ContractDraft {
  id: number;
  code: string;
  templateCode: string;
  title: string;
  serviceDescription: string;
  amount: string;
  startDate: string;
  endDate: string;
  paymentTerms?: string;
  status: ContractStatus;
  signedAt?: string;
  cancelledAt?: string;
  contractor: {
    name: string;
    email: string;
  };
  client: {
    name: string;
    documentType: DocumentType;
    document: string;
    email?: string;
    phone?: string;
    address?: string;
  };
}

export interface DashboardSummary {
  draftCount: number;
  sentCount: number;
  signedCount: number;
  signedTotalAmount: string;
  expiringIn30Days: {
    id: number;
    code: string;
    title: string;
    clientName: string;
    endDate: string;
    daysLeft: number;
  }[];
  recentContracts: Contract[];
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
