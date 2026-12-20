"use client";

import { useCallback, useRef, useState } from "react";
import type { z } from "zod";
import { fieldErrors } from "@/lib/validation";
import { scrollToTarget } from "@/lib/scroll";

export type Values = Record<string, string | boolean>;
type Status = "idle" | "submitting" | "success" | "error";

/** Strips display formatting (commas) from money fields before validation/submission. */
function normalize(values: Values, moneyFields: string[]) {
  const out: Values = { ...values };
  for (const f of moneyFields) if (typeof out[f] === "string") out[f] = (out[f] as string).replace(/,/g, "");
  return out;
}

export function useFormFlow<S extends z.ZodType>({
  schema,
  endpoint,
  initial,
  moneyFields = [],
}: {
  schema: S;
  endpoint: string;
  initial: Values;
  moneyFields?: string[];
}) {
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const valuesRef = useRef(values);
  valuesRef.current = values;
  // Callers pass array literals; keep a stable reference so callbacks below don't change every render.
  const moneyRef = useRef(moneyFields);
  moneyRef.current = moneyFields;

  const computeErrors = useCallback(
    (v: Values) => {
      const res = schema.safeParse(normalize(v, moneyRef.current));
      return res.success ? {} : fieldErrors(res.error);
    },
    [schema],
  );

  const set = useCallback(
    (name: string, value: string | boolean) => {
      setValues((prev) => {
        const next = { ...prev, [name]: value };
        // Re-validate live only for fields already shown as invalid.
        setErrors((e) => {
          if (!e[name]) return e;
          const all = computeErrors(next);
          const copy = { ...e };
          if (all[name]) copy[name] = all[name];
          else delete copy[name];
          return copy;
        });
        return next;
      });
    },
    [computeErrors],
  );

  const blur = useCallback(
    (name: string) => {
      setTouched((t) => ({ ...t, [name]: true }));
      const all = computeErrors(valuesRef.current);
      setErrors((e) => {
        const copy = { ...e };
        if (all[name] && valuesRef.current[name] !== "" && valuesRef.current[name] !== false) copy[name] = all[name];
        else if (!all[name]) delete copy[name];
        return copy;
      });
    },
    [computeErrors],
  );

  /** Validate a subset of fields (one wizard step). Returns true when valid. */
  const validateFields = useCallback(
    (fields: string[]) => {
      const all = computeErrors(valuesRef.current);
      const stepErrors: Record<string, string> = {};
      for (const f of fields) if (all[f]) stepErrors[f] = all[f];
      setErrors((e) => {
        const copy = { ...e };
        for (const f of fields) delete copy[f];
        return { ...copy, ...stepErrors };
      });
      setTouched((t) => ({ ...t, ...Object.fromEntries(fields.map((f) => [f, true])) }));
      const first = fields.find((f) => stepErrors[f]);
      if (first) document.getElementById(`f-${first}`)?.focus();
      return !first;
    },
    [computeErrors],
  );

  const submit = useCallback(async () => {
    setFormError(null);
    const all = computeErrors(valuesRef.current);
    if (Object.keys(all).length) {
      setErrors(all);
      setFormError("Please review the highlighted fields.");
      const first = Object.keys(all)[0];
      document.getElementById(`f-${first}`)?.focus();
      return { ok: false as const, fields: all };
    }
    setStatus("submitting");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(normalize(valuesRef.current, moneyRef.current)),
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; referenceId?: string; error?: string; fields?: Record<string, string>; result?: Record<string, unknown> };
      if (!res.ok || !data.ok) {
        if (data.fields) setErrors(data.fields);
        setFormError(data.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        return { ok: false as const, fields: data.fields ?? {} };
      }
      setReferenceId(data.referenceId ?? null);
      setResult(data.result ?? null);
      setStatus("success");
      // Clear sensitive values from memory once submitted.
      setValues(initial);
      const top = document.getElementById("application") ?? document.querySelector("main");
      if (top instanceof HTMLElement) scrollToTarget(top, -120);
      return { ok: true as const, fields: {} };
    } catch {
      setFormError("Network error — please check your connection and try again.");
      setStatus("error");
      return { ok: false as const, fields: {} };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [computeErrors, endpoint]);

  const fieldProps = (name: string) => ({
    name,
    value: values[name] as string,
    error: errors[name],
    onChange: (v: string) => set(name, v),
    onBlur: () => blur(name),
  });

  const checkProps = (name: string) => ({
    name,
    checked: Boolean(values[name]),
    error: errors[name],
    onChange: (v: boolean) => set(name, v),
  });

  return { values, errors, status, formError, referenceId, result, set, submit, validateFields, fieldProps, checkProps };
}
