"use client";

import { useState, type ReactNode } from "react";
import { AlertCircle, Check, ChevronDown, Eye, EyeOff, Lock } from "lucide-react";
import type { Mask } from "./masks";

type Base = {
  name: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
  required?: boolean;
};

const inputCls = (err?: string) =>
  `peer w-full rounded-xl border bg-white/60 px-4 pb-2.5 pt-6 text-base text-navy-900 placeholder-transparent outline-none transition-all duration-200 focus:bg-white/80 ${
    err
      ? "border-patriot-500/80 focus:border-patriot-500 focus:ring-4 focus:ring-patriot-500/15"
      : "border-navy-900/12 hover:border-navy-900/25 focus:border-gold-400/70 focus:ring-4 focus:ring-gold-400/10"
  }`;

const labelCls =
  "pointer-events-none absolute left-4 top-4 origin-left text-[15px] text-silver-500 transition-all duration-200 peer-focus:top-2 peer-focus:text-[11px] peer-focus:tracking-wide peer-focus:text-gold-400 peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:tracking-wide";

function Message({ id, error, hint }: { id: string; error?: string; hint?: ReactNode }) {
  if (error)
    return (
      <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-patriot-500">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden /> {error}
      </p>
    );
  if (hint) return <p id={id} className="mt-1.5 text-xs text-silver-500">{hint}</p>;
  return null;
}

export function TextField({
  name,
  label,
  error,
  hint,
  className = "",
  required = true,
  value,
  onChange,
  onBlur,
  mask,
  type = "text",
  inputMode,
  autoComplete,
  maxLength,
  prefix,
  sensitive = false,
}: Base & {
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  mask?: Mask;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  maxLength?: number;
  prefix?: string;
  /** Masks the value, disables autocomplete/spellcheck, and offers a show/hide toggle. */
  sensitive?: boolean;
}) {
  const [reveal, setReveal] = useState(false);
  const id = `f-${name}`;
  const msgId = `${id}-msg`;
  return (
    <div className={className}>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-4 top-6 text-base text-silver-300">{prefix}</span>}
        <input
          id={id}
          name={name}
          type={sensitive && !reveal ? "password" : type}
          inputMode={inputMode}
          autoComplete={sensitive ? "off" : autoComplete}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize={type === "email" || sensitive ? "off" : undefined}
          data-1p-ignore={sensitive ? true : undefined}
          data-lpignore={sensitive ? "true" : undefined}
          maxLength={maxLength}
          placeholder={label}
          value={value}
          required={required}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? msgId : undefined}
          onChange={(e) => onChange(mask ? mask(e.target.value) : e.target.value)}
          onBlur={onBlur}
          className={`${inputCls(error)} ${prefix ? "pl-8" : ""} ${sensitive ? "pr-12 tracking-wider" : ""}`}
        />
        <label htmlFor={id} className={`${labelCls} ${prefix ? "peer-placeholder-shown:left-8" : ""}`}>
          {label}
          {!required && <span className="ml-1 text-silver-500/70">(optional)</span>}
        </label>
        {sensitive && (
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            className="absolute right-1.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-silver-500 hover:text-navy-900"
            aria-label={reveal ? `Hide ${label}` : `Show ${label}`}
          >
            {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      <Message id={msgId} error={error} hint={hint} />
    </div>
  );
}

export function SelectField({
  name,
  label,
  error,
  hint,
  className = "",
  required = true,
  value,
  onChange,
  onBlur,
  options,
}: Base & {
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  options: readonly (readonly [string, string])[];
}) {
  const id = `f-${name}`;
  const msgId = `${id}-msg`;
  return (
    <div className={className}>
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          required={required}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? msgId : undefined}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={`${inputCls(error)} appearance-none pr-10 ${value ? "" : "text-silver-500"}`}
        >
          <option value="" disabled>
            Select…
          </option>
          {options.map(([v, l]) => (
            <option key={v} value={v} className="bg-white text-navy-900">
              {l}
            </option>
          ))}
        </select>
        <label htmlFor={id} className="pointer-events-none absolute left-4 top-2 text-[11px] tracking-wide text-silver-500">
          {label}
        </label>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-silver-500" aria-hidden />
      </div>
      <Message id={msgId} error={error} hint={hint} />
    </div>
  );
}

export function CheckboxField({
  name,
  checked,
  onChange,
  error,
  children,
  required = true,
}: {
  name: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: string;
  children: ReactNode;
  required?: boolean;
}) {
  const id = `f-${name}`;
  return (
    <div>
      <label
        htmlFor={id}
        className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition-colors ${
          error ? "border-patriot-500/60 bg-patriot-600/5" : checked ? "border-gold-400/40 bg-gold-400/5" : "border-navy-900/10 bg-navy-900/[0.02] hover:border-navy-900/20"
        }`}
      >
        <span className="relative mt-0.5 grid h-5 w-5 shrink-0 place-items-center">
          <input
            id={id}
            name={name}
            type="checkbox"
            checked={checked}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-msg` : undefined}
            onChange={(e) => onChange(e.target.checked)}
            className="peer absolute inset-0 h-5 w-5 cursor-pointer appearance-none rounded-md border border-navy-900/30 bg-white transition-colors checked:border-gold-400 checked:bg-gold-400"
          />
          <Check className="pointer-events-none relative h-3.5 w-3.5 text-navy-900 opacity-0 peer-checked:opacity-100" strokeWidth={3} aria-hidden />
        </span>
        <span className="text-[13px] leading-relaxed text-silver-300">
          {children}
          {!required && <span className="ml-1 text-silver-500">(optional)</span>}
        </span>
      </label>
      {error && <Message id={`${id}-msg`} error={error} />}
    </div>
  );
}

export function FieldGroup({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-1">
        <span className="font-display text-lg font-semibold text-navy-900">{title}</span>
        {description && <span className="mt-1 block text-sm text-silver-500">{description}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

export function SecureNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2.5 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3 text-xs leading-relaxed text-emerald-100/90">
      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/** Invisible honeypot field — bots fill it, humans never see it. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label htmlFor="f-website">Website</label>
      <input id="f-website" name="website" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
