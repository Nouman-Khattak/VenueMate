interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 rounded-[2.5rem] border border-border/40 bg-card/60 px-8 py-6 backdrop-blur-xl shadow-elegant md:flex-row md:items-end md:justify-between">
      <div className="space-y-1">
        {eyebrow ? (
          <p className="text-[10px] uppercase font-bold tracking-[0.3em] text-primary/80 ml-1">{eyebrow}</p>
        ) : null}
        <h1 className="font-playfair text-3xl font-bold tracking-tight text-foreground md:text-4xl">{title}</h1>
        <p className="max-w-2xl text-sm font-medium text-muted-foreground/80">{description}</p>
      </div>
      {action ? <div className="flex-shrink-0">{action}</div> : null}
    </div>
  );
}
