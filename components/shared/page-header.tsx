interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 rounded-[28px] border border-border/80 bg-surface px-6 py-5 shadow-soft md:flex-row md:items-end md:justify-between">
      <div className="space-y-1">
        {eyebrow ? (
          <p className="text-xs uppercase tracking-[0.28em] text-accent/70">{eyebrow}</p>
        ) : null}
        <h1 className="font-display text-3xl text-ink">{title}</h1>
        <p className="max-w-2xl text-sm text-ink/65">{description}</p>
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}
