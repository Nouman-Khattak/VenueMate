import { getInvoiceById } from "@/lib/supabase/data";
import { requireAdminUser } from "@/lib/auth/session";
import { InvoiceTemplate } from "@/components/dashboard/invoice-template";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { PrintTrigger } from "./print-trigger";
import { InvoiceActions } from "./invoice-actions";

interface InvoiceDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function InvoiceDetailPage({ params }: InvoiceDetailPageProps) {
  const { id } = await params;
  const user = await requireAdminUser();
  const invoice = await getInvoiceById(id, user);

  if (!invoice) {
    notFound();
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between no-print">
        <Link 
          href="/invoices"
          className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:text-secondary"
        >
          <ArrowLeft size={16} />
          Back to Invoices
        </Link>

        <div className="flex items-center gap-4">
           <div className="flex items-center gap-2 rounded-2xl bg-emerald-500/10 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-emerald-500 border border-emerald-500/20">
              <CheckCircle2 size={14} />
              Formal Document Verified
           </div>
           <PrintTrigger />
        </div>
      </div>

      <div className="invoice-container flex justify-center">
        <InvoiceTemplate invoice={invoice} />
      </div>

      <InvoiceActions />
    </div>
  );
}
