import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService, Topic } from '../../api.service';
import { NotificationService } from '../../shared/notification.service';

/** Lista de tópicos desde messaging-admin-service (requiere el rol Admin de Entra ID). */
@Component({
  standalone: false,
  selector: 'app-kafka-tab',
  template: `
    <section class="panel">
      <div class="section-title"><div><div class="eyebrow">PLATAFORMA DE STREAMING</div><h2>Tópicos Kafka</h2></div><button class="quiet" (click)="load()">Actualizar</button></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Tópico</th><th>Particiones</th><th>Réplicas mín.</th><th>Retención</th><th>Política</th></tr></thead>
          <tbody>
            <tr *ngFor="let topic of topics">
              <td class="mono">{{ topic.name }}</td>
              <td>{{ topic.partitions }}</td>
              <td>{{ topic.minReplicationFactor }}</td>
              <td>{{ topic.config['retention.ms'] }}</td>
              <td>{{ topic.config['cleanup.policy'] }}</td>
            </tr>
            <tr *ngIf="topics.length === 0"><td colspan="5" class="empty">Accede con un rol Admin para ver el administrador.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class KafkaTabComponent implements OnInit {
  topics: Topic[] = [];

  constructor(
    private readonly api: ApiService,
    private readonly notifications: NotificationService,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.topics().subscribe({
      next: rows => { this.topics = rows; this.changeDetector.markForCheck(); },
      error: e => this.notifications.error(e)
    });
  }
}
