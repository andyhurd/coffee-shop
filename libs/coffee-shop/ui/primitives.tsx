import type { ButtonHTMLAttributes, HTMLAttributes } from "react";

const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

export const PageShell = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cx(
      "flex flex-1 flex-col items-center bg-background text-foreground font-sans",
      className,
    )}
    {...props}
  />
);

export const PageMain = ({
  className,
  ...props
}: HTMLAttributes<HTMLElement>) => (
  <main
    className={cx(
      "flex w-full max-w-5xl flex-1 flex-col items-center justify-start px-6 py-12 sm:items-start sm:px-10",
      className,
    )}
    {...props}
  />
);

export const SplitLayout = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cx(
      "grid w-full grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start",
      className,
    )}
    {...props}
  />
);

export const PageHeader = ({
  className,
  ...props
}: HTMLAttributes<HTMLElement>) => (
  <header
    className={cx(
      "mb-8 flex w-full flex-wrap items-center justify-between gap-4 border-b border-border pb-4",
      className,
    )}
    {...props}
  />
);

export const PageTitle = ({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) => (
  <h1
    className={cx("text-3xl font-bold text-foreground", className)}
    {...props}
  />
);

export const Card = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cx("rounded-lg border border-border bg-surface p-4", className)}
    {...props}
  />
);

export type ButtonVariant =
  "default" | "primary" | "info" | "success" | "warning" | "danger";

export type ButtonSize = "xs" | "sm" | "md";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  default:
    "border border-border bg-surface-muted text-foreground hover:opacity-85",
  primary: "bg-accent text-accent-foreground hover:opacity-90",
  info: "border border-info/40 bg-info/15 text-info hover:bg-info/25",
  success:
    "border border-success/40 bg-success/15 text-success hover:bg-success/25",
  warning:
    "border border-warning/40 bg-warning/15 text-warning hover:bg-warning/25",
  danger: "border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  xs: "px-2 py-1 text-xs",
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export const Button = ({
  variant = "default",
  size = "sm",
  type = "button",
  className,
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={cx(
      "rounded font-medium disabled:opacity-40",
      BUTTON_VARIANTS[variant],
      BUTTON_SIZES[size],
      className,
    )}
    {...props}
  />
);

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger";

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: "border-border bg-surface-muted text-muted",
  info: "border-info/35 bg-info/15 text-info",
  success: "border-success/35 bg-success/15 text-success",
  warning: "border-warning/40 bg-warning/15 text-warning",
  danger: "border-danger/35 bg-danger/15 text-danger",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
  pill?: boolean;
};

export const Badge = ({
  tone = "neutral",
  pill = false,
  className,
  ...props
}: BadgeProps) => (
  <span
    className={cx(
      "border text-xs font-medium",
      pill ? "rounded-full px-2 py-0.5" : "rounded px-1.5 py-0.5",
      BADGE_TONES[tone],
      className,
    )}
    {...props}
  />
);

export type AlertTone = Exclude<BadgeTone, "neutral">;

type AlertProps = HTMLAttributes<HTMLParagraphElement> & {
  tone?: AlertTone;
};

export const Alert = ({
  tone = "info",
  role,
  className,
  ...props
}: AlertProps) => (
  <p
    role={role ?? (tone === "danger" ? "alert" : "status")}
    className={cx(
      "rounded border px-3 py-2 text-sm font-medium",
      BADGE_TONES[tone],
      className,
    )}
    {...props}
  />
);
