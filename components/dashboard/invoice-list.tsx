"use client";

import Link from "next/link";
import { Invoice } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import { 
  Receipt, 
  Printer, 
  Eye, 
  MoreHorizontal, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle 
} from "lucide-react";
import { motion } from "framer-motion";

interface InvoiceListProps {
  invoices: Invoice[];
}

export function InvoiceList({ invoices }: InvoiceListProps) {
  if (!invoices.length) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-[2.5rem] border border-dashed border-border/40 bg-card/20 text-center lg:glass-panel">
        <div className="rounded-full bg-secondary/10 p-4 text-secondary mb-4 ring-1 ring-secondary/20">
          <Receipt size={32} />
        </div>
        <h3 className="text-xl font-bodoni font-bold text-foreground">No Invoices Issued</h3>
        <p className="mt-2 text-sm text-muted-foreground max-w-[300px]">
          Start generating professional invoices from your approved bookings to track revenue.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[2.5rem] border border-border/30 bg-card/40 shadow-sm lg:glass-panel ring-1 ring-white/10">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border/40 bg-muted/20">
              <th className="px-5 py-5 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground xl:px-8">Reference</th>
              <th className="px-5 py-5 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground xl:px-8">Customer</th>
              <th className="px-5 py-5 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground xl:px-8">Issued Date</th>
              <th className="px-5 py-5 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground text-right xl:px-8">Amount</th>
              <th className="px-5 py-5 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground xl:px-8">Status</th>
              <th className="px-5 py-5 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground text-center xl:px-8">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/20">
            {invoices.map((invoice, idx) => (
              <motion.tr 
                key={invoice.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group hover:bg-muted/30 transition-colors"
              >
                <td className="px-5 py-5 xl:px-8">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary/10 text-secondary ring-1 ring-secondary/20">
                      <Receipt size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-xs text-foreground tracking-tight">{invoice.invoiceNumber}</p>
                      <p className="text-[9px] font-medium text-muted-foreground/60 uppercase tracking-widest">Digital Snapshot</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-5 xl:px-8">
                  <div className="space-y-0.5">
                    <p className="font-bold text-xs text-foreground">{(invoice.booking as any)?.customerName || 'Direct Billing'}</p>
                    <p className="text-[10px] text-muted-foreground/80 font-medium">{(invoice.booking as any)?.eventType} · {(invoice.booking as any)?.hallName}</p>
                  </div>
                </td>
                <td className="px-5 py-5 xl:px-8">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Clock size={12} className="text-secondary" />
                    {formatDate(invoice.issueDate)}
                  </div>
                </td>
                <td className="px-5 py-5 text-right xl:px-8">
                  <p className="font-bodoni text-lg font-bold text-foreground">
                    {formatCurrency(Number(invoice.totalAmount))}
                  </p>
                </td>
                <td className="px-5 py-5 xl:px-8">
                   <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[8px] font-bold uppercase tracking-[0.2em] border shadow-sm ${
                    invoice.status === 'paid' 
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                      : invoice.status === 'issued'
                      ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                      : 'bg-slate-500/10 text-slate-500 border-slate-500/20'
                  }`}>
                    <div className={`h-1 w-1 rounded-full ${
                      invoice.status === 'paid' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`} />
                    {invoice.status}
                  </div>
                </td>
                <td className="px-5 py-5 xl:px-8">
                  <div className="flex items-center justify-center gap-2">
                    <Link 
                      href={`/invoices/${invoice.id}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-border/40 bg-card text-muted-foreground transition-all hover:border-emerald-500/40 hover:text-emerald-500 hover:shadow-lg hover:shadow-emerald-500/10"
                    >
                      <Eye size={16} />
                    </Link>
                    <Link 
                      href={`/invoices/${invoice.id}?print=true`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-primary transition-all hover:scale-105 active:scale-95 shadow-lg shadow-secondary/10"
                    >
                      <Printer size={16} />
                    </Link>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
