import { getInvoiceById } from "@/lib/supabase/data";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { InvoiceTemplate } from "@/components/dashboard/invoice-template";
import { MaterialPageContainer, MaterialButton } from "@/components/material";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { PrintTrigger } from "./print-trigger";
import { InvoiceActions } from "./invoice-actions";
import { Box } from "@mui/material";

interface InvoiceDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function InvoiceDetailPage({ params }: InvoiceDetailPageProps) {
  const { id } = await params;
  const user = await requireSubscribedOwnerUser();
  const invoice = await getInvoiceById(id, user);

  if (!invoice) {
    notFound();
  }

  return (
    <MaterialPageContainer>
      <Box className="no-print" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Link href="/invoices">
          <MaterialButton variant="outlined">
            <ArrowLeft style={{ marginRight: '8px' }} size={18} />
            Back to Invoices
          </MaterialButton>
        </Link>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <PrintTrigger />
        </Box>
      </Box>

      {invoice.status === "paid" && (
        <Box className="no-print" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, p: 2, backgroundColor: '#e8f5e9', borderRadius: '8px' }}>
          <CheckCircle2 size={20} color="#4caf50" />
          <span style={{ color: '#2e7d32' }}>This invoice has been paid in full.</span>
        </Box>
      )}

      <Box className="invoice-print-shell" sx={{ backgroundColor: 'white', p: 4, borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <InvoiceTemplate invoice={invoice} />
      </Box>
      
      <InvoiceActions />
    </MaterialPageContainer>
  );
}
