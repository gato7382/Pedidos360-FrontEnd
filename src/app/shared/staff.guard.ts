import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CurrentUserService } from './current-user.service';

/**
 * Deja entrar solo a Trabajador y Admin; un Cliente vuelve al workspace.
 * Es una protección de interfaz: el backend igual responde 403 si un cliente pide un pedido ajeno.
 */
export const staffGuard: CanActivateFn = () => {
  const user = inject(CurrentUserService);
  return user.isStaff ? true : inject(Router).createUrlTree(['/workspace']);
};
