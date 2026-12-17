"use client";
import { useTransition } from "react";
import { setOrderStatus } from "../actions";
import { STATUS_LABEL } from "../status";
import type { OrderStatus } from "@/lib/types";

export function StatusSelect({ id, status }: { id: string; status: OrderStatus }) {
  const [pending, start] = useTransition();
  return (
    <select
      className={`a-select s-${status}`}
      defaultValue={status}
      disabled={pending}
      aria-label="Status do pedido"
      onChange={(e) => {
        const v = e.target.value;
        start(() => setOrderStatus(id, v));
      }}
    >
      {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => (
        <option key={s} value={s}>
          {STATUS_LABEL[s]}
        </option>
      ))}
    </select>
  );
}
