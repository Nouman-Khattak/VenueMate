import { z } from "zod";

export const venueSchema = z.object({
  name: z.string().min(3),
  city: z.string().min(2),
  address: z.string().min(5),
  description: z.string().min(5),
  coverImage: z.any(),
  status: z.enum(["active", "inactive", "archived"]).default("active")
});

export const hallSchema = z.object({
  venueId: z.string().min(1),
  name: z.string().min(2),
  capacity: z.coerce.number().int().positive(),
  hallRent: z.coerce.number().positive(),
  status: z.enum(["active", "inactive", "archived"]).default("active")
});

export const menuItemSchema = z.object({
  venueId: z.string().uuid(),
  categoryId: z.string().uuid(),
  name: z.string().min(2),
  description: z.string().optional(),
  imageUrl: z.string().optional()
});

export const packageSlotSchema = z.object({
  categoryId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1)
});

export const menuPackageSchema = z.object({
  venueId: z.string().uuid(),
  name: z.string().min(2),
  pricePerHead: z.coerce.number().positive(),
  slots: z.array(packageSlotSchema).optional()
});

export const decorPackageSchema = z.object({
  venueId: z.string().uuid(),
  name: z.string().min(2),
  description: z.string().trim().max(500).optional(),
  price: z.coerce.number().positive(),
  imageUrl: z.string().optional()
});

export const extraServiceSchema = z.object({
  venueId: z.string().min(1),
  name: z.string().min(2),
  price: z.coerce.number().positive(),
  pricingModel: z.enum(["flat", "per_guest"])
});

export const bookingReviewSchema = z.object({
  bookingId: z.string().min(1),
  action: z.enum(["approve", "reject"]),
  reason: z.string().max(250).optional()
});

export const paymentSchema = z.object({
  bookingId: z.string().min(1),
  amount: z.coerce.number().positive(),
  reference: z.string().min(3)
});

export const paymentVerificationSchema = z.object({
  paymentId: z.string().uuid(),
  bookingId: z.string().uuid(),
  action: z.enum(["verify", "reject"]),
  note: z.string().max(250).optional()
});

export const subscriptionPlanSchema = z.object({
  amount: z.coerce.number().positive(),
  isActive: z.coerce.boolean(),
  easypaisaInstructions: z.string().trim().min(5),
  jazzcashInstructions: z.string().trim().min(5),
  bankTransferInstructions: z.string().trim().min(5)
});

export const subscriptionPaymentSubmissionSchema = z.object({
  paymentMethod: z.enum(["easypaisa", "jazzcash", "bank_transfer"]),
  transactionId: z.string().trim().min(3).max(120),
  note: z.string().trim().max(250).optional()
});

export const subscriptionReviewSchema = z.object({
  submissionId: z.string().uuid(),
  action: z.enum(["approve", "reject"]),
  rejectionReason: z.string().trim().max(250).optional()
});
