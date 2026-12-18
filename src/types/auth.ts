export type Rol = 'admin' | 'gerente' | 'recepcionista' | 'mesero' | 'cocinero';

export interface Usuario {
  id_user: number;
  nombre: string;
  ap_pat: string;
  ap_mat: string;
  ci: string;
  username: string;
  correo: string;
  rol: Rol;
}

export type SessionUser = Usuario;

export interface LoginAttempt {
  username: string;
  attempts: number;
  lockedUntil: number | null;
}

export interface SystemLog {
  id_log: number;
  id_user: number;
  accion: string;
  tipo: string;
  fecha_hora: string;
  usuario?: Pick<Usuario, 'id_user' | 'nombre' | 'ap_pat' | 'username' | 'rol'>;
}