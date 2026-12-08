import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService, Order } from '../../api.service';
import { CurrentUserService } from '../../shared/current-user.service';
import { describeError } from '../../shared/notification.service';
import { ORDER_TRANSITIONS, stateLabel } from '../../shared/order-states';

/**
 * Página /workspace/pedidos/:id (solo Trabajador y Admin, ver staffGuard).
 * Muestra el detalle de un pedido (GET /api/orders/{id}) y permite avanzar su estado
 * (PATCH /api/orders/{id}/state). Cada cambio genera un evento hacia Kafka y RabbitMQ.
 */
@Component({
  standalone: false,
  selector: 'app-order-detail',
  templateUrl: './order-detail.component.html'
})
export class OrderDetailComponent implements OnInit {
  order?: Order;
  loading = true;
  updating = false;
  message = '';
  error = '';
  readonly stateLabel = stateLabel;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly api: ApiService,
    private readonly user: CurrentUserService,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.api.order(id).subscribe({
      next: order => { this.order = order; this.loading = false; this.changeDetector.markForCheck(); },
      error: e => { this.error = describeError(e); this.loading = false; this.changeDetector.markForCheck(); }
    });
  }

  get nextStates(): readonly string[] {
    return this.order ? ORDER_TRANSITIONS[this.order.state] ?? [] : [];
  }

  get itemCount(): number {
    return this.order?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  }

  changeState(state: string): void {
    if (!this.order || this.updating) return;
    if (state === 'CANCELADO' && !window.confirm('¿Cancelar este pedido? Esta acción no se puede deshacer.')) return;
    this.updating = true;
    this.message = '';
    this.error = '';
    this.api.setState(this.order.id, state, this.user.userId).subscribe({
      next: updated => {
        this.order = updated;
        this.updating = false;
        this.message = `Pedido marcado como ${stateLabel(updated.state)}. El evento quedó en cola para Kafka y RabbitMQ.`;
        this.changeDetector.markForCheck();
      },
      error: e => {
        this.error = describeError(e);
        this.updating = false;
        this.changeDetector.markForCheck();
      }
    });
  }
}
