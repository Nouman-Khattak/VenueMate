"use client";

import { createClient } from "@/lib/supabase/client";
import { revalidatePath } from "next/cache";

export async function createInvoiceAction(booking: any) {
  const supabase = createClient();
  
  // 1. Check if invoice already exists for this booking
  const { data: existing } = await supabase
    .from("invoices")
    .select("invoice_number")
    .eq("booking_id", booking.id)
    .single();

  if (existing) {
    return { error: "Invoice already exists for this booking" };
  }

  // 2. Generate Invoice Number (VM-2025-XXX)
  // Get counts to generate next number
  const { count } = await supabase
    .from("invoices")
    .select("*", { count: 'exact', head: true });

  const nextNum = (count || 0) + 1;
  const invoiceNumber = `VM-2025-${nextNum.toString().padStart(3, '0')}`;

  // 3. Create the invoice
  const { data, error } = await supabase
    .from("invoices")
    .insert({
      booking_id: booking.id,
      invoice_number: invoiceNumber,
      total_amount: booking.totalPrice,
      status: 'issued',
      issue_date: new Date().toISOString(),
      due_date: booking.date // Due on event date as requested
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating invoice:", error);
    return { error: "Failed to create invoice" };
  }

  // revalidatePath("/bookings");
  // revalidatePath("/invoices");

  return { success: true, data };
}

export async function updateInvoiceStatusAction(id: string, status: string) {
  const supabase = createClient();
  
  const { error } = await supabase
    .from("invoices")
    .update({ status })
    .eq("id", id);

  if (error) return { error: "Failed to update status" };

  return { success: true };
}
