import { getInvoices } from "@/lib/supabase/data";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { MaterialPageHeader, MaterialPageContainer } from "@/components/material";
import { InvoiceList } from "@/components/dashboard/invoice-list";
import { Suspense } from "react";

export default async function InvoicesPage() {
  const user = await requireSubscribedOwnerUser();
  const invoices = await getInvoices(user);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Revenue & Invoices"
        subtitle="Track formal billing snapshots, payment statuses, and revenue documentation."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Suspense fallback={<div>Loading...</div>}>
          <InvoiceList invoices={invoices} />
        </Suspense>
      </div>
    </MaterialPageContainer>
  );
}
