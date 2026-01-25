import { getSupabaseAuth } from '../config/supabase.js';
import type { AuthResponse, AuthError, User } from '@supabase/supabase-js';

export interface RegisterResult {
  success: boolean;
  user?: User;
  error?: string;
}

export interface LoginResult {
  success: boolean;
  user?: User;
  accessToken?: string;
  error?: string;
}

export class AuthService {
  /**
   * Enmascarar email para logs (seguridad)
   */
  private maskEmail(email: string): string {
    const [local, domain] = email.split('@');
    if (!domain) return '***';
    const maskedLocal = local.length > 2
      ? local[0] + '*'.repeat(local.length - 2) + local[local.length - 1]
      : '**';
    return `${maskedLocal}@${domain}`;
  }

  /**
   * Registrar un nuevo usuario
   */
  async register(email: string, password: string): Promise<RegisterResult> {
    try {
      const supabase = getSupabaseAuth();

      const { data, error } = await supabase.auth.signUp({
        email,
        password
      });

      if (error) {
        return {
          success: false,
          error: this.translateError(error)
        };
      }

      if (!data.user) {
        return {
          success: false,
          error: 'No se pudo crear el usuario'
        };
      }

      console.log(`[Auth] Usuario registrado: ${this.maskEmail(email)}`);

      return {
        success: true,
        user: data.user
      };
    } catch (err) {
      console.error('[Auth] Error en registro:', err);
      return {
        success: false,
        error: 'Error interno del servidor'
      };
    }
  }

  /**
   * Iniciar sesión
   */
  async login(email: string, password: string): Promise<LoginResult> {
    try {
      const supabase = getSupabaseAuth();

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        return {
          success: false,
          error: this.translateError(error)
        };
      }

      if (!data.user || !data.session) {
        return {
          success: false,
          error: 'Credenciales inválidas'
        };
      }

      console.log(`[Auth] Usuario logueado: ${this.maskEmail(email)}`);

      return {
        success: true,
        user: data.user,
        accessToken: data.session.access_token
      };
    } catch (err) {
      console.error('[Auth] Error en login:', err);
      return {
        success: false,
        error: 'Error interno del servidor'
      };
    }
  }

  /**
   * Verificar un token de acceso
   */
  async verifyToken(token: string): Promise<User | null> {
    try {
      const supabase = getSupabaseAuth();

      const { data, error } = await supabase.auth.getUser(token);

      if (error) {
        console.log(`[Auth] Token verification failed: ${error.message}`);
        return null;
      }

      if (!data.user) {
        console.log('[Auth] Token valid but no user data');
        return null;
      }

      return data.user;
    } catch (err) {
      console.error('[Auth] Token verification error:', err);
      return null;
    }
  }

  /**
   * Cerrar sesión
   */
  async logout(token: string): Promise<void> {
    try {
      const supabase = getSupabaseAuth();
      await supabase.auth.signOut();
    } catch (err) {
      console.error('[Auth] Error en logout:', err);
    }
  }

  /**
   * Traducir errores de Supabase a español
   */
  private translateError(error: AuthError): string {
    const errorMap: Record<string, string> = {
      'Invalid login credentials': 'Email o contraseña incorrectos',
      'Email not confirmed': 'Debes confirmar tu email antes de ingresar',
      'User already registered': 'Este email ya está registrado',
      'Password should be at least 6 characters': 'La contraseña debe tener al menos 6 caracteres',
      'Unable to validate email address: invalid format': 'Formato de email inválido',
      'Email rate limit exceeded': 'Demasiados intentos, intenta más tarde'
    };

    return errorMap[error.message] || error.message;
  }
}

// Singleton
export const authService = new AuthService();
