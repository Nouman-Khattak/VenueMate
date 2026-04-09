interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 rounded-[2.5rem] border border-border/40 bg-card/40 px-10 py-8 backdrop-blur-2xl shadow-sm md:flex-row md:items-center md:justify-between lg:glass-panel">
      <div className="space-y-1">
        {eyebrow ? (
          <p className="text-[10px] uppercase font-bold tracking-[0.4em] text-secondary/80 ml-1 mb-1">{eyebrow}</p>
        ) : null}
        <h1 className="font-bodoni text-3xl font-bold tracking-tight text-foreground md:text-4xl">{title}</h1>
        <p className="max-w-xl text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/30">{description}</p>
      </div>
      {action ? <div className="flex-shrink-0">{action}</div> : null}
    </div>
  );
}
