import { getInvoices } from "@/lib/supabase/data";
import { requireAdminUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/shared/page-header";
import { InvoiceList } from "@/components/dashboard/invoice-list";
import { Suspense } from "react";
import { Receipt } from "lucide-react";

export default async function InvoicesPage() {
  const user = await requireAdminUser();
  const invoices = await getInvoices(user);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Financial Records"
        title="Revenue & Invoices"
        description="Track formal billing snapshots, payment statuses, and revenue documentation."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Simple Stat Summary */}
         <div className="rounded-[2rem] border border-border/30 bg-card/40 p-6 lg:glass-panel flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center ring-1 ring-emerald-500/20">
               <Receipt size={24} />
            </div>
            <div>
               <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Total Issued</p>
               <p className="text-2xl font-bodoni font-bold text-foreground">{invoices.length} Invoices</p>
            </div>
         </div>
         <div className="rounded-[2rem] border border-border/30 bg-card/40 p-6 lg:glass-panel flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center ring-1 ring-secondary/20">
               <Receipt size={24} />
            </div>
            <div>
               <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Pending Payment</p>
               <p className="text-2xl font-bodoni font-bold text-foreground">{invoices.filter(i => i.status !== 'paid').length}</p>
            </div>
         </div>
         <div className="rounded-[2rem] border border-border/30 bg-card/40 p-6 lg:glass-panel flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center ring-1 ring-blue-500/20">
               <Receipt size={24} />
            </div>
            <div>
               <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Settled Invoices</p>
               <p className="text-2xl font-bodoni font-bold text-foreground">{invoices.filter(i => i.status === 'paid').length}</p>
            </div>
         </div>
      </div>

      <Suspense fallback={<div className="h-96 w-full animate-pulse rounded-[2.5rem] bg-muted/20" />}>
        <InvoiceList invoices={invoices} />
      </Suspense>
    </div>
  );
}
