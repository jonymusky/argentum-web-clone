/**
 * Rate Limiter para eventos de Socket.io
 * Previene spam y ataques DoS
 */

interface RateLimitConfig {
  maxRequests: number;  // Máximo de requests permitidos
  windowMs: number;     // Ventana de tiempo en ms
}

interface ClientRateData {
  requests: number;
  windowStart: number;
}

// Configuración por tipo de evento
export const RATE_LIMITS: Record<string, RateLimitConfig> = {
  'chat:send': { maxRequests: 5, windowMs: 5000 },      // 5 mensajes cada 5 segundos
  'player:move': { maxRequests: 30, windowMs: 1000 },   // 30 movimientos por segundo
  'pvp:attack': { maxRequests: 3, windowMs: 1000 },     // 3 ataques por segundo
  'spell:cast': { maxRequests: 2, windowMs: 1000 },     // 2 hechizos por segundo
  'item:pickup': { maxRequests: 5, windowMs: 1000 },    // 5 pickups por segundo
  'auth:login': { maxRequests: 3, windowMs: 60000 },    // 3 intentos por minuto
  'auth:register': { maxRequests: 2, windowMs: 60000 }, // 2 registros por minuto
  'default': { maxRequests: 10, windowMs: 1000 }        // Default: 10 por segundo
};

export class RateLimiter {
  private clients: Map<string, Map<string, ClientRateData>> = new Map();
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    // Limpiar datos viejos cada minuto
    this.cleanupInterval = setInterval(() => this.cleanup(), 60000);
  }

  /**
   * Verificar si un cliente puede realizar una acción
   * @returns true si está permitido, false si está rate-limited
   */
  isAllowed(clientId: string, eventType: string): boolean {
    const config = RATE_LIMITS[eventType] || RATE_LIMITS['default'];
    const now = Date.now();

    // Obtener o crear mapa de eventos para este cliente
    if (!this.clients.has(clientId)) {
      this.clients.set(clientId, new Map());
    }
    const clientEvents = this.clients.get(clientId)!;

    // Obtener o crear datos de rate limit para este evento
    const eventData = clientEvents.get(eventType);

    if (!eventData) {
      // Primera request de este tipo
      clientEvents.set(eventType, { requests: 1, windowStart: now });
      return true;
    }

    // Verificar si la ventana expiró
    if (now - eventData.windowStart > config.windowMs) {
      // Nueva ventana
      eventData.requests = 1;
      eventData.windowStart = now;
      return true;
    }

    // Verificar límite
    if (eventData.requests >= config.maxRequests) {
      return false; // Rate limited
    }

    // Incrementar contador
    eventData.requests++;
    return true;
  }

  /**
   * Obtener tiempo restante hasta que se pueda hacer otra request
   */
  getRetryAfter(clientId: string, eventType: string): number {
    const config = RATE_LIMITS[eventType] || RATE_LIMITS['default'];
    const clientEvents = this.clients.get(clientId);

    if (!clientEvents) return 0;

    const eventData = clientEvents.get(eventType);
    if (!eventData) return 0;

    const elapsed = Date.now() - eventData.windowStart;
    return Math.max(0, config.windowMs - elapsed);
  }

  /**
   * Limpiar datos de clientes desconectados o ventanas expiradas
   */
  private cleanup(): void {
    const now = Date.now();
    const maxWindowMs = Math.max(...Object.values(RATE_LIMITS).map(c => c.windowMs));

    for (const [clientId, events] of this.clients) {
      for (const [eventType, data] of events) {
        if (now - data.windowStart > maxWindowMs * 2) {
          events.delete(eventType);
        }
      }
      if (events.size === 0) {
        this.clients.delete(clientId);
      }
    }
  }

  /**
   * Eliminar datos de un cliente (al desconectarse)
   */
  removeClient(clientId: string): void {
    this.clients.delete(clientId);
  }

  /**
   * Detener el limpiador
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }
}

// Singleton para uso global
export const rateLimiter = new RateLimiter();
