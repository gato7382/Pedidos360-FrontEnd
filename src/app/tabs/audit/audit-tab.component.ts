import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService, AuditEvent, RabbitAuditEvent } from '../../api.service';
import { NotificationService } from '../../shared/notification.service';

/**
 * Muestra lo que procesaron los consumidores:
 * audit-service desde Kafka y RabbitMQ, y report-service desde el tópico audit.timeline.
 */
@Component({
  standalone: false,
  selector: 'app-audit-tab',
  templateUrl: './audit-tab.component.html'
})
export class AuditTabComponent implements OnInit {
  auditEvents: AuditEvent[] = [];
  rabbitEvents: RabbitAuditEvent[] = [];
  timelineEvents: AuditEvent[] = [];

  constructor(
    private readonly api: ApiService,
    private readonly notifications: NotificationService,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.audit().subscribe({
      next: rows => { this.auditEvents = rows; this.changeDetector.markForCheck(); },
      error: e => this.notifications.error(e)
    });
    this.api.rabbitAudit().subscribe({
      next: rows => { this.rabbitEvents = rows; this.changeDetector.markForCheck(); },
      error: e => this.notifications.error(e)
    });
    this.api.auditTimeline().subscribe({
      next: rows => { this.timelineEvents = rows; this.changeDetector.markForCheck(); },
      error: e => this.notifications.error(e)
    });
  }
}
