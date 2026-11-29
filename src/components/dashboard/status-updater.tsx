"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { STATUS_TRANSITIONS, type OrderStatus } from "@/lib/domain/order-status";

/**
 * Lets the user pick a valid next status (state machine in lib/domain).
 * Persistence is not connected yet, so applying shows an explicit
 * "not saved" notice instead of pretending the change succeeded.
 */
export function StatusUpdater({ current, dict }: { current: OrderStatus; dict: Dictionary }) {
  const t = dict.orderDetail;
  const options = STATUS_TRANSITIONS[current];
  const [next, setNext] = useState<OrderStatus | "">(options[0] ?? "");
  const [note, setNote] = useState("");
  const [attempted, setAttempted] = useState(false);

  if (options.length === 0) {
    return <p className="text-sm text-gray-500">{t.noTransitions}</p>;
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setAttempted(true);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label={t.nextStatus} htmlFor="next-status">
        <Select id="next-status" value={next} onChange={(e) => { setNext(e.target.value as OrderStatus); setAttempted(false); }}>
          {options.map((s) => (
            <option key={s} value={s}>{dict.status[s]}</option>
          ))}
        </Select>
      </Field>
      <Field label={t.note} htmlFor="status-note" optional={dict.common.optional}>
        <Input id="status-note" value={note} placeholder={t.notePlaceholder} onChange={(e) => setNote(e.target.value)} />
      </Field>
      {attempted && (
        <Notice tone="warning" title={dict.backend.notSavedTitle}>
          {dict.backend.notSaved}
        </Notice>
      )}
      <Button type="submit" className="w-full">{t.apply}</Button>
    </form>
  );
}
