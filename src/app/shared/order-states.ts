/** Mismas transiciones que valida OrdersController en el backend. */
export const ORDER_TRANSITIONS: Record<string, readonly string[]> = {
  CREADO: ['ACEPTADO', 'CANCELADO'],
  ACEPTADO: ['EN_PREPARACION', 'CANCELADO'],
  EN_PREPARACION: ['DESPACHADO', 'CANCELADO'],
  DESPACHADO: ['ENTREGADO']
};

/** Nombre legible de cada estado para la interfaz. */
export const STATE_LABELS: Record<string, string> = {
  CREADO: 'Creado',
  ACEPTADO: 'Aceptado',
  EN_PREPARACION: 'En preparación',
  DESPACHADO: 'Despachado',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado'
};

export function stateLabel(state: string): string {
  return STATE_LABELS[state] ?? state;
}
