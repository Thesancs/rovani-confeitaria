"use client";
import { useOptimistic, useTransition } from "react";
import { toggleProduct } from "../actions";

export function ActiveToggle({ id, active }: { id: string; active: boolean }) {
  const [pending, start] = useTransition();
  const [on, setOn] = useOptimistic(active);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className="a-switch"
      disabled={pending}
      onClick={() =>
        start(async () => {
          setOn(!on);
          await toggleProduct(id, !on);
        })
      }
    >
      <span className="a-switch-track" aria-hidden>
        <span />
      </span>
      {on ? "No site" : "Oculto"}
    </button>
  );
}
