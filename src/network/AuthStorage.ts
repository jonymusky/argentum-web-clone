// Manejo seguro de tokens de autenticación en localStorage

import { authLogger } from '../utils/Logger';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'argentum_access_token',
  USER_ID: 'argentum_user_id',
  REMEMBER_EMAIL: 'argentum_remember_email'
} as const;

export interface StoredAuth {
  accessToken: string;
  userId: string;
}

class AuthStorage {
  /**
   * Guardar credenciales de autenticación
   */
  saveAuth(accessToken: string, userId: string): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      localStorage.setItem(STORAGE_KEYS.USER_ID, userId);
    } catch (error) {
      authLogger.warn('No se pudo guardar en localStorage:', error);
    }
  }

  /**
   * Obtener credenciales guardadas
   */
  getAuth(): StoredAuth | null {
    try {
      const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const userId = localStorage.getItem(STORAGE_KEYS.USER_ID);

      if (accessToken && userId) {
        return { accessToken, userId };
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Obtener solo el token
   */
  getAccessToken(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    } catch {
      return null;
    }
  }

  /**
   * Limpiar credenciales (logout)
   */
  clearAuth(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER_ID);
    } catch (error) {
      authLogger.warn('No se pudo limpiar localStorage:', error);
    }
  }

  /**
   * Guardar email para "recordarme"
   */
  saveRememberEmail(email: string): void {
    try {
      localStorage.setItem(STORAGE_KEYS.REMEMBER_EMAIL, email);
    } catch {
      // Ignorar errores de localStorage
    }
  }

  /**
   * Obtener email guardado
   */
  getRememberEmail(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEYS.REMEMBER_EMAIL);
    } catch {
      return null;
    }
  }

  /**
   * Limpiar email recordado
   */
  clearRememberEmail(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.REMEMBER_EMAIL);
    } catch {
      // Ignorar errores
    }
  }

  /**
   * Verificar si hay una sesión guardada
   */
  hasStoredSession(): boolean {
    return this.getAuth() !== null;
  }
}

// Singleton
export const authStorage = new AuthStorage();
