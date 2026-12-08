import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService, ReportSummary } from '../../api.service';
import { NotificationService } from '../../shared/notification.service';

/** KPIs que calcula report-service a partir de los eventos del tópico pedidos.eventos. */
@Component({
  standalone: false,
  selector: 'app-reports-tab',
  template: `
    <section class="panel">
      <div class="section-title"><div><div class="eyebrow">ANALÍTICA</div><h2>Resumen de pedidos</h2></div><button class="quiet" (click)="load()">Actualizar</button></div>
      <div class="metrics" *ngIf="summary">
        <article><span>Pedidos creados</span><strong>{{ summary.totalPedidos }}</strong></article>
        <article><span>Entregados</span><strong>{{ summary.entregados }}</strong></article>
        <article><span>Cancelados</span><strong>{{ summary.cancelados }}</strong></article>
        <article><span>Venta de pedidos</span><strong>{{ summary.ventasCreadas | currency:'CLP':'symbol-narrow':'1.0-0' }}</strong></article>
        <article><span>Tiempo promedio</span><strong>{{ summary.leadTimePromedioSeg | number:'1.0-0' }} s</strong></article>
      </div>
      <p class="empty" *ngIf="!summary">Esperando eventos del grupo report-group.</p>
    </section>
  `
})
export class ReportsTabComponent implements OnInit {
  summary?: ReportSummary;

  constructor(
    private readonly api: ApiService,
    private readonly notifications: NotificationService,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.reports().subscribe({
      next: value => { this.summary = value; this.changeDetector.markForCheck(); },
      error: e => this.notifications.error(e)
    });
  }
}
