import { Injectable } from '@angular/core';
import { MsalService } from '@azure/msal-angular';
import { AccountInfo } from '@azure/msal-browser';

/**
 * Usuario que inició sesión con Microsoft Entra ID y sus roles de aplicación.
 * Los roles vienen en el claim "roles" del ID token. Sin rol asignado, el usuario es Cliente.
 *
 * Ocultar botones según el rol es solo para la interfaz: quien realmente autoriza
 * es el backend, que vuelve a revisar los roles del access token en cada petición.
 */
@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  constructor(private readonly msal: MsalService) {}

  private get account(): AccountInfo | undefined {
    return this.msal.instance.getActiveAccount() ?? this.msal.instance.getAllAccounts()[0];
  }

  get userId(): string {
    return this.account?.localAccountId || this.account?.username || '';
  }

  get roles(): string[] {
    const roles = this.account?.idTokenClaims?.['roles'];
    return Array.isArray(roles) ? roles.map(String) : [];
  }

  get isAdmin(): boolean {
    return this.roles.includes('Admin');
  }

  /** Trabajador o Admin: gestiona pedidos y el catálogo. Auditoría, reportes y Kafka son solo de Admin. */
  get isStaff(): boolean {
    return this.isAdmin || this.roles.includes('Trabajador');
  }

  get roleLabel(): string {
    if (this.isAdmin) return 'Admin';
    if (this.isStaff) return 'Trabajador';
    return 'Cliente';
  }
}
