import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';

/**
 * Mensaje de estado compartido por todas las pestañas.
 * Es un signal: cuando una pestaña lo cambia, el aviso del WorkspaceComponent se actualiza solo.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly message = signal('');

  show(text: string): void {
    this.message.set(text);
  }

  clear(): void {
    this.message.set('');
  }

  error(error: unknown): void {
    this.message.set(describeError(error));
  }
}

/** Traduce un error HTTP del API a un mensaje para el usuario. */
export function describeError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 401) return 'El API rechazó la sesión. Vuelve a ingresar con Microsoft.';
    if (error.status === 403) return 'Tu cuenta no tiene permisos para esta operación.';
    // ApiExceptionHandler del backend responde { status, error, timestamp }.
    const detail = error.error?.error ?? error.error?.detail;
    if (error.status >= 400 && error.status < 500 && typeof detail === 'string') return detail;
  }
  return 'No se pudo completar la solicitud. Revisa la conexión con el API e inténtalo de nuevo.';
}
