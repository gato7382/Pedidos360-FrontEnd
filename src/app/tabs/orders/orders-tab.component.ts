import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService, Order, Product } from '../../api.service';
import { CurrentUserService } from '../../shared/current-user.service';
import { NotificationService } from '../../shared/notification.service';

/** Mismas transiciones que valida OrdersController en el backend. */
const ORDER_TRANSITIONS: Record<string, readonly string[]> = {
  CREADO: ['ACEPTADO', 'CANCELADO'],
  ACEPTADO: ['EN_PREPARACION', 'CANCELADO'],
  EN_PREPARACION: ['DESPACHADO', 'CANCELADO'],
  DESPACHADO: ['ENTREGADO']
};

@Component({
  standalone: false,
  selector: 'app-orders-tab',
  templateUrl: './orders-tab.component.html'
})
export class OrdersTabComponent implements OnInit {
  products: Product[] = [];
  orders: Order[] = [];
  busy = false;
  updatingOrders = new Set<string>();
  selectedProductId = '';
  quantity = 1;
  commune = '';
  branchId = 'SUC-01';

  constructor(
    private readonly api: ApiService,
    private readonly user: CurrentUserService,
    private readonly notifications: NotificationService,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  get userId(): string {
    return this.user.userId;
  }

  ngOnInit(): void {
    this.api.products().subscribe({
      next: rows => { this.products = rows; this.changeDetector.markForCheck(); },
      error: e => this.notifications.error(e)
    });
    this.loadOrders();
  }

  loadOrders(): void {
    this.api.orders().subscribe({
      next: rows => { this.orders = rows; this.changeDetector.markForCheck(); },
      error: e => this.notifications.error(e)
    });
  }

  createOrder(): void {
    if (!this.selectedProductId || !this.userId || !Number.isInteger(this.quantity) || this.quantity < 1) {
      this.notifications.show('Elige un producto y escribe una cantidad entera mayor que cero.');
      return;
    }
    this.busy = true;
    this.api.createOrder({
      customerId: this.userId,
      actorUserId: this.userId,
      channel: 'APP',
      commune: this.commune || 'Providencia',
      branchId: this.branchId,
      items: [{ productId: this.selectedProductId, quantity: this.quantity }]
    }).subscribe({
      next: () => {
        this.notifications.show('Pedido creado. Su evento quedó en cola para Kafka y RabbitMQ.');
        this.busy = false;
        this.loadOrders();
        this.changeDetector.markForCheck();
      },
      error: e => { this.notifications.error(e); this.busy = false; this.changeDetector.markForCheck(); }
    });
  }

  changeState(order: Order, event: Event): void {
    const selection = event.target as HTMLSelectElement;
    const state = selection.value;
    selection.value = '';
    if (!this.userId || !this.transitions(order).includes(state) || this.updatingOrders.has(order.id)) return;
    this.updatingOrders.add(order.id);
    this.api.setState(order.id, state, this.userId).subscribe({
      next: updated => {
        this.updatingOrders.delete(order.id);
        this.orders = this.orders.map(row => row.id === updated.id ? updated : row);
        this.notifications.show('Estado actualizado. El evento quedó en cola para Kafka y RabbitMQ.');
        this.changeDetector.markForCheck();
      },
      error: error => {
        this.updatingOrders.delete(order.id);
        this.notifications.error(error);
        this.changeDetector.markForCheck();
      }
    });
  }

  /** Estados a los que este usuario puede mover el pedido (el backend aplica la misma regla). */
  transitions(order: Order): readonly string[] {
    if (this.user.isStaff) return ORDER_TRANSITIONS[order.state] ?? [];
    return order.state === 'CREADO' && order.customerId === this.userId ? ['CANCELADO'] : [];
  }

  get isStaff(): boolean {
    return this.user.isStaff;
  }
}
