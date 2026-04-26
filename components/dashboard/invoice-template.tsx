"use client";

import { Invoice, Booking } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import { Logo } from "@/components/shared/logo";
import { Receipt, Calendar, User, Phone, MapPin, Building2, Utensils, Star } from "lucide-react";

interface InvoiceTemplateProps {
  invoice: Invoice;
}

export function InvoiceTemplate({ invoice }: InvoiceTemplateProps) {
  const booking = invoice.booking as any;
  const hall = booking?.halls;
  const venue = hall?.venues;

  // Calculate Breakdown
  const guestCount = booking?.guest_count || 0;
  const hallRent = Number(hall?.hall_rent) || 0;
  const menuPrice = Number(booking?.menu_packages?.price_per_head) || 0;
  const menuTotal = menuPrice * guestCount;
  const decorSelection = booking?.booking_decor_selections?.[0];
  const decorPrice = Number(decorSelection?.final_decor_total ?? booking?.decor_packages?.base_price ?? booking?.decor_packages?.price) || 0;
  
  // Payments logic
  const payments = booking?.payments || [];
  const totalPaid = payments.reduce((sum: number, p: any) => sum + (p.status === 'paid' ? Number(p.amount) : 0), 0);
  const balanceDue = Number(invoice.totalAmount) - totalPaid;

  return (
    <div className="invoice-container mx-auto w-full max-w-[800px] bg-white text-slate-900 shadow-2xl p-0 overflow-hidden print:shadow-none print:m-0 print:max-w-none">
      {/* Decorative Brand Header */}
      <div className="relative h-40 bg-[#022c22] p-10 overflow-hidden print:h-32">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-transparent" />
        <div className="absolute right-[-5%] top-[-50%] h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="space-y-2">
             <div className="flex items-center gap-4">
               <div className="h-14 w-14 bg-white rounded-3xl flex items-center justify-center shadow-xl ring-1 ring-black/5">
                 <Logo iconOnly className="gap-0" />
               </div>
               <div className="space-y-1">
                 <h1 className="font-bodoni text-4xl font-bold tracking-tight text-white leading-none">Plan Karo</h1>
                 <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-emerald-400 opacity-90">Elite Concierge Service</p>
               </div>
             </div>
          </div>
          <div className="text-right">
            <h2 className="text-4xl font-bodoni font-bold italic text-white/90">Invoice</h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-400/80 mt-1">Ref: {invoice.invoiceNumber}</p>
          </div>
        </div>
      </div>

      <div className="p-10 space-y-10 print:p-8">
        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-12 border-b border-slate-100 pb-10">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <Building2 size={12} />
              <span>Provider Details</span>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-lg text-emerald-950">{venue?.name || "Plan Karo Partner"}</p>
              <p className="text-sm text-slate-500 leading-relaxed flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                {venue?.address || "Address details on file"}
              </p>
            </div>
          </div>

          <div className="space-y-4 text-right">
            <div className="flex items-center justify-end gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <User size={12} />
              <span>Billed to Customer</span>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-lg text-emerald-950">{booking?.customer_name}</p>
              <p className="text-sm text-slate-500 flex items-center justify-end gap-2">
                {booking?.customer_phone}
                <Phone size={14} className="text-emerald-600" />
              </p>
            </div>
          </div>
        </div>

        {/* Event Details Ribbon */}
        <div className="rounded-3xl bg-slate-50 p-6 flex items-center justify-between border border-slate-100">
          <div className="text-center px-6">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">Issue Date</p>
            <p className="font-bold text-sm text-slate-700">{formatDate(invoice.issueDate)}</p>
          </div>
          <div className="h-8 w-[1px] bg-slate-200" />
          <div className="text-center px-6">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">Due Date</p>
            <p className="font-bold text-sm text-emerald-600 underline decoration-emerald-200 underline-offset-4">{formatDate(invoice.dueDate)}</p>
          </div>
          <div className="h-8 w-[1px] bg-slate-200" />
          <div className="text-center px-6">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">Event Type</p>
            <p className="font-bold text-sm text-slate-700 capitalize">{booking?.event_type}</p>
          </div>
          <div className="h-8 w-[1px] bg-slate-200" />
          <div className="text-center px-6">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">Status</p>
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-[8px] font-bold uppercase tracking-widest ${
              invoice.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {invoice.status}
            </span>
          </div>
        </div>

        {/* Detailed Items Table */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            <Receipt size={12} />
            <span>Service Breakdown</span>
          </div>
          <div className="overflow-hidden rounded-3xl border border-slate-100 shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-emerald-950 text-white">
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest">Description</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-center">Unit</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-center">Price</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                <tr>
                  <td className="px-6 py-5">
                    <p className="font-bold text-slate-900">Hall Space Reservation</p>
                    <p className="text-xs text-slate-500">{hall?.name || 'Grand Ballroom'}</p>
                  </td>
                  <td className="px-6 py-5 text-center text-sm font-medium text-slate-600">Fixed</td>
                  <td className="px-6 py-5 text-center text-sm font-medium text-slate-600">{formatCurrency(hallRent)}</td>
                  <td className="px-6 py-5 text-right font-bold text-slate-900">{formatCurrency(hallRent)}</td>
                </tr>
                {menuPrice > 0 && (
                  <tr>
                    <td className="px-6 py-5">
                      <p className="font-bold text-slate-900">Elite Culinary Package</p>
                      <p className="text-xs text-slate-500">{booking?.menu_packages?.name || 'Custom Selection'}</p>
                    </td>
                    <td className="px-6 py-5 text-center text-sm font-medium text-slate-600">{guestCount} Guests</td>
                    <td className="px-6 py-5 text-center text-sm font-medium text-slate-600">{formatCurrency(menuPrice)}</td>
                    <td className="px-6 py-5 text-right font-bold text-slate-900">{formatCurrency(menuTotal)}</td>
                  </tr>
                )}
                {decorPrice > 0 && (
                  <tr>
                    <td className="px-6 py-5">
                      <p className="font-bold text-slate-900">Decor Package</p>
                      <p className="text-xs text-slate-500">{booking?.decor_packages?.name || "Venue Decor"}</p>
                      {decorSelection && (
                        <p className="mt-1 text-[10px] text-slate-400">
                          Base {formatCurrency(Number(decorSelection.base_price) || 0)} · Add-ons {formatCurrency(Number(decorSelection.addons_total) || 0)} · Custom {formatCurrency(Number(decorSelection.customization_total) || 0)}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-5 text-center text-sm font-medium text-slate-600">Fixed</td>
                    <td className="px-6 py-5 text-center text-sm font-medium text-slate-600">{formatCurrency(decorPrice)}</td>
                    <td className="px-6 py-5 text-right font-bold text-slate-900">{formatCurrency(decorPrice)}</td>
                  </tr>
                )}
                <tr className="bg-slate-50/50">
                  <td colSpan={3} className="px-6 py-4 text-right text-[11px] font-bold underline uppercase tracking-[0.2em] text-slate-400">Calculated Subtotal</td>
                  <td className="px-6 py-4 text-right text-lg font-bodoni font-bold text-emerald-950">{formatCurrency(Number(invoice.totalAmount))}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary & Totals */}
        <div className="grid grid-cols-2 gap-10 items-end">
          <div className="space-y-4 rounded-3xl border border-dashed border-slate-200 p-6">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Payment Summary</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Total Charged</span>
                <span className="font-medium text-slate-900">{formatCurrency(Number(invoice.totalAmount))}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Verified Payments</span>
                <span className="font-medium text-emerald-600">-{formatCurrency(totalPaid)}</span>
              </div>
              <div className="h-[1px] bg-slate-100 my-2" />
              <div className="flex justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-950">Balance Due</span>
                <span className="text-xl font-bold text-emerald-950">{formatCurrency(balanceDue)}</span>
              </div>
            </div>
          </div>

          <div className="text-right space-y-4">
            <div className="inline-block rounded-2xl bg-emerald-950 p-6 text-white min-w-[240px]">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-400 mb-2">Final Invoice Amount</p>
              <h3 className="font-bodoni text-4xl font-bold">{formatCurrency(Number(invoice.totalAmount))}</h3>
            </div>
            <p className="text-[10px] italic text-slate-400">Please settle the balance by the due date to ensure event availability.</p>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-10 border-t border-slate-100 flex items-center justify-between opacity-60">
           <div className="flex items-center gap-2">
              <Star size={14} className="text-amber-500" />
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Plan Karo Powered Elite Concierge</p>
           </div>
           <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">© 2025 Plan Karo Technologies</p>
        </div>
      </div>
      
      {/* Print Specific styles */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          html,
          body {
            background: #ffffff !important;
            width: 210mm !important;
            height: 286mm !important;
            margin: 0 !important;
            overflow: hidden !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body * {
            visibility: hidden !important;
          }
          .invoice-container,
          .invoice-container * {
            visibility: visible !important;
          }
          body > *:not(:has(.invoice-container)) {
            display: none !important;
          }
          .MuiContainer-root,
          .invoice-print-shell {
            width: 210mm !important;
            max-width: 210mm !important;
            height: 286mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            background: #ffffff !important;
          }
          .invoice-container { 
            position: absolute !important; 
            left: 0 !important; 
            top: 0 !important; 
            width: 238.6mm !important;
            max-width: 238.6mm !important;
            height: 325mm !important;
            box-shadow: none !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            transform: scale(0.88);
            transform-origin: top left;
          }
          .invoice-container > div:first-child {
            height: 26mm !important;
            padding: 7mm 9mm !important;
          }
          .invoice-container > div:nth-child(2) {
            padding: 7mm 9mm !important;
            gap: 5mm !important;
          }
          .invoice-container h1,
          .invoice-container h2 {
            font-size: 24pt !important;
          }
          .invoice-container h3 {
            font-size: 22pt !important;
          }
          .invoice-container .space-y-10 > :not([hidden]) ~ :not([hidden]) {
            margin-top: 5mm !important;
          }
          .invoice-container .p-10,
          .invoice-container .p-8,
          .invoice-container .p-6 {
            padding: 5mm !important;
          }
          .invoice-container .py-5 {
            padding-top: 3mm !important;
            padding-bottom: 3mm !important;
          }
          .invoice-container .py-4 {
            padding-top: 2.5mm !important;
            padding-bottom: 2.5mm !important;
          }
          .invoice-container .px-6 {
            padding-left: 4mm !important;
            padding-right: 4mm !important;
          }
          .invoice-container table {
            page-break-inside: avoid;
          }
          .invoice-container * {
            page-break-inside: avoid;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
