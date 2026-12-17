import type { ComponentProps, ReactNode } from "react";
import { japaneseEnabled } from "@/lib/i18n";

type FieldSize = "sm" | "lg";

const LABEL_STYLES: Record<FieldSize, string> = {
  sm: "text-sm font-medium text-stone",
  lg: "font-semibold text-ink",
};

const CONTROL_STYLES: Record<FieldSize, string> = {
  sm: "mt-1 px-3 py-2.5",
  lg: "mt-4 px-4 py-3",
};

const controlBase =
  "w-full rounded-lg border border-line text-ink outline-none focus:border-indigo";

function FieldLabel({
  size,
  badge,
  children,
}: {
  size: FieldSize;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <span className={`flex items-center gap-3 ${LABEL_STYLES[size]}`}>
      {badge}
      <span>{children}</span>
    </span>
  );
}

export function AdminTextField({
  label,
  badge,
  size = "sm",
  ...props
}: Omit<ComponentProps<"input">, "size"> & {
  label: ReactNode;
  badge?: ReactNode;
  size?: FieldSize;
}) {
  return (
    <label className="block">
      <FieldLabel size={size} badge={badge}>
        {label}
      </FieldLabel>
      <input {...props} className={`${controlBase} ${CONTROL_STYLES[size]}`} />
    </label>
  );
}

export function AdminTextArea({
  label,
  badge,
  size = "sm",
  ...props
}: ComponentProps<"textarea"> & {
  label: ReactNode;
  badge?: ReactNode;
  size?: FieldSize;
}) {
  return (
    <label className="block">
      <FieldLabel size={size} badge={badge}>
        {label}
      </FieldLabel>
      <textarea
        {...props}
        className={`${controlBase} ${CONTROL_STYLES[size]}`}
      />
    </label>
  );
}

export function AdminCheckbox({
  label,
  help,
  checked,
  onChange,
  className = "",
}: {
  label: string;
  help: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}) {
  return (
    <label className={`flex items-start gap-3 ${className}`.trim()}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-5 w-5 accent-indigo"
      />
      <span>
        <span className="block font-semibold text-ink">{label}</span>
        <span className="mt-0.5 block text-sm text-stone">{help}</span>
      </span>
    </label>
  );
}

export function AdminSelect({
  label,
  badge,
  size = "sm",
  ...props
}: Omit<ComponentProps<"select">, "size"> & {
  label: ReactNode;
  badge?: ReactNode;
  size?: FieldSize;
}) {
  return (
    <label className="block">
      <FieldLabel size={size} badge={badge}>
        {label}
      </FieldLabel>
      <select {...props} className={`${controlBase} ${CONTROL_STYLES[size]}`} />
    </label>
  );
}

export function AdminRequired() {
  return (
    <span className="text-sm font-semibold text-magenta-deep">Required</span>
  );
}

export function AdminOptional() {
  return <span className="text-sm font-normal text-stone">Optional</span>;
}

export function JapaneseOnly({ children }: { children: ReactNode }) {
  return japaneseEnabled ? children : null;
}

export function AdminAutoJapanese() {
  return <span className="text-sm font-normal text-stone">Written for you from the English</span>;
}

export function AdminCharacterCount({
  value,
  max,
  as: Tag = "p",
  className = "mt-1 block text-right text-xs text-stone",
}: {
  value: string;
  max: number;
  as?: "p" | "span";
  className?: string;
}) {
  return (
    <Tag className={className}>
      {value.length} / {max} characters
    </Tag>
  );
}
