import { Injectable } from '@angular/core';
import { MsalService } from '@azure/msal-angular';

/** Identificador del usuario que inició sesión con Microsoft Entra ID. */
@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  constructor(private readonly msal: MsalService) {}

  get userId(): string {
    const account = this.msal.instance.getActiveAccount() ?? this.msal.instance.getAllAccounts()[0];
    return account?.localAccountId || account?.username || '';
  }
}
