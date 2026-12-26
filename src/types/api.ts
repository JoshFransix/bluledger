// Auth Types
export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  name?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

// Organization Types
export interface Organization {
  id: string;
  name: string;
  role: "admin" | "member" | "viewer";
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrganizationDto {
  name: string;
}

// Account Types
export type AccountType =
  | "ASSET"
  | "LIABILITY"
  | "EQUITY"
  | "REVENUE"
  | "EXPENSE";

export interface Account {
  id: string;
  organizationId: string;
  name: string;
  type: AccountType;
  balance: string;
  currency: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccountDto {
  name: string;
  type: AccountType;
  currency?: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateAccountDto {
  name?: string;
  type?: AccountType;
  currency?: string;
  description?: string;
  isActive?: boolean;
}

// Transaction Types
export type TransactionType = "INCOME" | "EXPENSE" | "TRANSFER";

export interface Transaction {
  id: string;
  organizationId: string;
  type: TransactionType;
  amount: string;
  currency: string;
  description: string | null;
  date: string;
  category: string | null;
  tags: string[];
  fromAccountId: string | null;
  toAccountId: string | null;
  fromAccount?: { id: string; name: string } | null;
  toAccount?: { id: string; name: string } | null;
  clientId?: string | null;
  client?: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionDto {
  type: TransactionType;
  amount: number;
  currency?: string;
  description?: string;
  date?: string;
  category?: string;
  tags?: string[];
  fromAccountId?: string;
  toAccountId?: string;
  clientId?: string | null;
}

export interface UpdateTransactionDto {
  type?: TransactionType;
  amount?: number;
  currency?: string;
  description?: string;
  date?: string;
  category?: string;
  tags?: string[];
  fromAccountId?: string;
  toAccountId?: string;
  clientId?: string | null;
}

// Client Types
export interface Client {
  id: string;
  name: string;
  email: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface SaveClientDto {
  name?: string;
  email?: string | null;
  isActive?: boolean;
}

// Goal Types
export interface MonthlyGoal {
  /** YYYY-MM. The goal holds from here until a later one replaces it. */
  month: string;
  revenueTarget: string | null;
  expenseBudget: string | null;
}

export interface SetGoalDto {
  revenueTarget: number | null;
  expenseBudget: number | null;
}

// Notification Types
export interface AppNotification {
  id: string;
  kind: "ENTRY" | "LOW_BALANCE" | "OVER_BUDGET";
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface NotificationList {
  unread: number;
  items: AppNotification[];
}
