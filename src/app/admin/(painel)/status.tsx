import type { OrderStatus } from "@/lib/types";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  novo: "Novo",
  confirmado: "Confirmado",
  entregue: "Entregue",
  cancelado: "Cancelado",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`a-status s-${status}`}>{STATUS_LABEL[status]}</span>;
}
