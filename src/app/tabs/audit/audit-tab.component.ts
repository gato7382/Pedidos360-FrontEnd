import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService, AuditEvent, CatalogAuditEvent, RabbitAuditEvent } from '../../api.service';
import { NotificationService } from '../../shared/notification.service';

/** Cada sub-pestaña es una fuente de eventos distinta. */
export type AuditSource = 'catalog' | 'kafka' | 'rabbit' | 'timeline';

/** Cuántos eventos se muestran antes de pedir "Ver más". */
const PAGE_SIZE = 20;

/**
 * Muestra lo que procesaron los consumidores:
 * audit-service desde Kafka y RabbitMQ (pedidos y catálogo), y report-service desde el tópico audit.timeline.
 * Las fuentes van en sub-pestañas con buscador para no mezclar cientos de eventos en una sola lista.
 */
@Component({
  standalone: false,
  selector: 'app-audit-tab',
  templateUrl: './audit-tab.component.html'
})
export class AuditTabComponent implements OnInit {
  auditEvents: AuditEvent[] = [];
  rabbitEvents: RabbitAuditEvent[] = [];
  catalogEvents: CatalogAuditEvent[] = [];
  timelineEvents: AuditEvent[] = [];

  source: AuditSource = 'catalog';
  search = '';
  limit = PAGE_SIZE;

  readonly sources: Array<{ id: AuditSource; label: string; broker: string; description: string }> = [
    { id: 'catalog', label: 'Cambios de catálogo', broker: 'RabbitMQ',
      description: 'catalog-service → exchange pedidos360.catalog (topic) → cola pedidos360.catalog.audit.queue → audit-service.' },
    { id: 'kafka', label: 'Pedidos', broker: 'Kafka',
      description: 'orders-service → tópico pedidos.eventos → consumer group audit-group (audit-service).' },
    { id: 'rabbit', label: 'Pedidos', broker: 'RabbitMQ',
      description: 'orders-service → exchange pedidos360.events (direct) → cola pedidos360.audit.queue → audit-service.' },
    { id: 'timeline', label: 'Línea de tiempo', broker: 'Kafka',
      description: 'audit-service → tópico audit.timeline → consumer group audit-timeline-group (report-service).' }
  ];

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
    this.api.catalogAudit().subscribe({
      next: rows => { this.catalogEvents = rows; this.changeDetector.markForCheck(); },
      error: e => this.notifications.error(e)
    });
    this.api.auditTimeline().subscribe({
      next: rows => { this.timelineEvents = rows; this.changeDetector.markForCheck(); },
      error: e => this.notifications.error(e)
    });
  }

  select(source: AuditSource): void {
    this.source = source;
    this.search = '';
    this.limit = PAGE_SIZE;
  }

  resetLimit(): void {
    this.limit = PAGE_SIZE;
  }

  showMore(): void {
    this.limit += PAGE_SIZE;
  }

  get current() {
    return this.sources.find(s => s.id === this.source)!;
  }

  count(source: AuditSource): number {
    return this.rows(source).length;
  }

  /** Eventos de la fuente elegida que coinciden con el buscador (tipo, pedido, producto o estado). */
  get filtered(): EventRow[] {
    const term = this.search.trim().toLowerCase();
    const rows = this.rows(this.source);
    return term ? rows.filter(row => row.searchText.includes(term)) : rows;
  }

  get visible(): EventRow[] {
    return this.filtered.slice(0, this.limit);
  }

  /** Lleva las cuatro fuentes a una misma forma para usar una sola plantilla. */
  private rows(source: AuditSource): EventRow[] {
    switch (source) {
      case 'catalog':
        return this.catalogEvents.map(e => row(e.tipo, e.nombre, e.precio, e.recibidaEn, true, [e.productoId]));
      case 'kafka':
        return this.auditEvents.map(e => row(e.tipo, `Pedido ${e.pedidoId.slice(0, 8)} · ${e.estadoNuevo}`, undefined, e.fecha, false, [e.pedidoId, e.estadoNuevo]));
      case 'rabbit':
        return this.rabbitEvents.map(e => row(e.tipo, `Pedido ${e.pedidoId.slice(0, 8)}`, undefined, e.recibidaEn, true, [e.pedidoId]));
      case 'timeline':
        return this.timelineEvents.map(e => row(e.tipo, `Pedido ${e.pedidoId.slice(0, 8)} · ${e.estadoNuevo}`, undefined, e.fecha, false, [e.pedidoId, e.estadoNuevo]));
    }
  }
}

export interface EventRow {
  tipo: string;
  detail: string;
  price?: number;
  date: string;
  rabbit: boolean;
  searchText: string;
}

function row(tipo: string, detail: string, price: number | undefined, date: string, rabbit: boolean, extra: string[]): EventRow {
  return { tipo, detail, price, date, rabbit, searchText: [tipo, detail, ...extra].join(' ').toLowerCase() };
}
