export type Priority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'Todo' | 'InProgress' | 'Completed';
export type Role = 'admin' | 'user';

export interface User {
  id: number;
  username: string;
  name: string;
  role: Role;
  email: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: { token: string; user: User; };
}

export interface Task {
  Id: number;
  Title: string;
  Description: string;
  Priority: Priority;
  DueDate: string;
  Status: TaskStatus;
  AssignedTo: string;
  Role: string;
  CreatedAt: string;
  UpdatedAt?: string;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  priority: Priority;
  dueDate: string;
  status: TaskStatus;
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  completed: number;
  highPriority: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface TaskFilter {
  search: string;
  priority: string;
  status: string;
}
