"use client";

import { Bell, Check } from "@/components/p/icons";
import { useOptimistic, useTransition } from "react";
import { toggleLiveReminder } from "@/app/actions";

export function ReminderButton({ liveId, active, variant = "secundario", ativoLabel = "Lembrete ativo", inativoLabel = "Lembrar-me" }: { liveId: string; active: boolean; variant?: "secundario" | "vidro"; ativoLabel?: string; inativoLabel?: string }) {
  const [on, setOn] = useOptimistic(active);
  const [, start] = useTransition();
  const click = () =>
    start(async () => {
      setOn(!on);
      await toggleLiveReminder(liveId, !on);
    });
  return (
    <button type="button" className={`p-btn p-btn--${variant}`} aria-pressed={on} onClick={click} aria-label={on ? ativoLabel : inativoLabel}>
      {on ? <Check /> : <Bell />}
      <span className="p-btn__txt">{on ? ativoLabel : inativoLabel}</span>
    </button>
  );
}
