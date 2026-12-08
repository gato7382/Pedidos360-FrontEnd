import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService, Product, ProductInput } from '../../api.service';
import { CurrentUserService } from '../../shared/current-user.service';
import { NotificationService } from '../../shared/notification.service';

const EMPTY_FORM: ProductInput = { name: '', category: '', description: '', price: 0 };

/**
 * CRUD de productos contra catalog-service:
 * GET /api/products, POST (crear), PUT /{id} (editar) y DELETE /{id} (desactivar).
 * Todos ven el catálogo; solo Trabajador y Admin ven el formulario y los botones de edición.
 */
@Component({
  standalone: false,
  selector: 'app-catalog-tab',
  templateUrl: './catalog-tab.component.html'
})
export class CatalogTabComponent implements OnInit {
  products: Product[] = [];
  productForm: ProductInput = { ...EMPTY_FORM };
  /** Id del producto que se está editando; null cuando el formulario crea uno nuevo. */
  editingId: string | null = null;
  busy = false;

  constructor(
    private readonly api: ApiService,
    private readonly notifications: NotificationService,
    private readonly changeDetector: ChangeDetectorRef,
    readonly user: CurrentUserService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.api.products().subscribe({
      next: rows => { this.products = rows; this.changeDetector.markForCheck(); },
      error: e => this.notifications.error(e)
    });
  }

  save(): void {
    this.busy = true;
    const request = this.editingId
      ? this.api.updateProduct(this.editingId, this.productForm)
      : this.api.createProduct(this.productForm);
    const done = this.editingId ? 'Producto actualizado.' : 'Producto guardado.';
    request.subscribe({
      next: () => {
        this.notifications.show(done);
        this.resetForm();
        this.busy = false;
        this.loadProducts();
      },
      error: e => { this.notifications.error(e); this.busy = false; this.changeDetector.markForCheck(); }
    });
  }

  edit(product: Product): void {
    this.editingId = product.id;
    this.productForm = {
      name: product.name,
      category: product.category,
      description: product.description ?? '',
      price: product.price
    };
    this.notifications.clear();
  }

  remove(product: Product): void {
    if (!window.confirm(`¿Eliminar "${product.name}" del catálogo?`)) return;
    this.busy = true;
    this.api.deleteProduct(product.id).subscribe({
      next: () => {
        this.notifications.show('Producto eliminado del catálogo.');
        if (this.editingId === product.id) this.resetForm();
        this.busy = false;
        this.loadProducts();
      },
      error: e => { this.notifications.error(e); this.busy = false; this.changeDetector.markForCheck(); }
    });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  private resetForm(): void {
    this.editingId = null;
    this.productForm = { ...EMPTY_FORM };
    this.changeDetector.markForCheck();
  }
}
