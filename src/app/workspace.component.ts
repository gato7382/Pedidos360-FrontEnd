import { Component } from '@angular/core';
import { CurrentUserService } from './shared/current-user.service';
import { NotificationService } from './shared/notification.service';

export type WorkspaceTab = 'pedidos' | 'catalogo' | 'auditoria' | 'reportes' | 'administracion';

/**
 * Contenedor de la vista protegida por MsalGuard.
 * Solo maneja las pestañas y el aviso; cada pestaña es su propio componente en src/app/tabs/
 * y carga sus datos al mostrarse (ngOnInit).
 */
@Component({
  standalone: false,
  selector: 'app-workspace',
  templateUrl: './workspace.component.html'
})
export class WorkspaceComponent {
  activeTab: WorkspaceTab = 'pedidos';

  constructor(readonly notifications: NotificationService, readonly user: CurrentUserService) {}

  setTab(tab: WorkspaceTab): void {
    this.activeTab = tab;
    this.notifications.clear();
  }
}
