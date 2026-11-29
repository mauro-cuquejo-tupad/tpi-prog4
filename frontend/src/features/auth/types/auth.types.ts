export type Role = "user" | "admin";

export interface User {
  id: number;
  username: string;
  full_name: string;
  email: string;
  role: Role;
  disabled: boolean;
  created_at: string;
}

export type UsuarioAuth = User;

export interface RegisterFormData {
  username: string;
  full_name: string;
  email: string;
  password: string;
}

export interface UsuarioAdmin {
  id: number;
  username: string;
  full_name: string;
  email: string;
  role: Role;
  disabled: boolean;
  created_at: string;
}
