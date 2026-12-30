import { z } from "zod";

// Accepts standard 8-4-4-4-12 UUIDs including seeded IDs (Zod v4 .uuid() rejects version 0)
const uuidLike = (msg = "Invalid ID") =>
  z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, msg);

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  grade_or_department: z.string().trim().max(80).optional(),
  student_identifier: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine((v) => /^INCSAI\d{4,10}$/.test(v), {
      message: "Enter a valid School ID starting with INCSAI (e.g. INCSAI005609)",
    }),
  is_minor: z.boolean().default(true),
  guardian_name: z.string().trim().max(120).optional(),
  guardian_email: z.string().email("Enter a valid guardian email").optional().or(z.literal("")),
});

export const createListingSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(140),
  category_id: uuidLike("Select a valid category"),
  subcategory_id: uuidLike("Select a valid subcategory").optional().nullable(),
  brand: z.string().trim().max(80).optional().default(""),
  model: z.string().trim().max(80).optional().default(""),
  description: z.string().trim().min(10, "Please provide a clear description (at least 10 characters)").max(3000),
  condition_declared: z.enum(["new_unused", "like_new", "good", "fair", "poor"]),
  seller_quality_rating: z.number().int().min(1).max(5),
  defects_disclosure: z.array(z.string()).default([]),
  defect_notes: z.string().max(1000).optional().default(""),
  accessories_included: z.string().max(500).optional().default(""),
  asking_price: z.number().positive("Asking price must be greater than ₹0").max(500000),
  ownership_declared: z.literal(true, {
    message: "You must declare legitimate ownership or authority to sell this item",
  }),
  deposit_confirmed: z.literal(true, {
    message: "You must confirm that you will deposit this item at the thrift room",
  }),
  images: z
    .array(
      z.object({
        storage_path: z.string().min(1),
        public_url: z.string().min(1),
        alt_text: z.string().optional().default(""),
        is_primary: z.boolean().optional().default(false),
        file_size_bytes: z.number().optional(),
        mime_type: z.string().optional(),
      })
    )
    .min(1, "At least one actual photograph of the product is required"),
  attributes: z
    .array(
      z.object({
        attribute_id: uuidLike("Invalid attribute").optional().nullable(),
        attribute_name: z.string().min(1),
        attribute_value: z.string().min(1),
      })
    )
    .optional()
    .default([]),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80),
  description: z.string().trim().max(400).optional().default(""),
  icon_name: z.string().trim().max(40).optional().default("Package"),
  default_commission_rate: z.number().min(0).max(50).nullable().optional(),
  sort_order: z.number().int().min(0).optional().default(0),
  is_active: z.boolean().optional().default(true),
});

export const commissionRuleSchema = z.object({
  name: z.string().trim().min(2).max(100),
  category_id: uuidLike("Select a valid category").nullable().optional(),
  rate_percent: z.number().min(0).max(50),
  minimum_fee: z.number().min(0).max(5000).optional().default(0),
  is_global_default: z.boolean().optional().default(false),
  is_active: z.boolean().optional().default(true),
  change_reason: z.string().max(250).optional().default("Administrator update"),
});

export const posSaleSchema = z.object({
  product_id: uuidLike("Invalid product"),
  buyer_id: uuidLike("Invalid buyer").optional().nullable(),
  reservation_id: uuidLike("Invalid reservation").optional().nullable(),
  payment_method: z.enum(["cash", "upi_pos", "card_pos"]),
  amount_received: z.number().positive(),
  notes: z.string().max(500).optional().default(""),
});

export const disputeSchema = z.object({
  order_id: uuidLike("Invalid order").optional().nullable(),
  product_id: uuidLike("Invalid product").optional().nullable(),
  reason: z.enum([
    "product_mismatch",
    "undisclosed_defects",
    "incorrect_description",
    "damaged_item",
    "lost_item",
    "payment_issue",
    "duplicate_transaction",
    "seller_cancellation",
    "buyer_cancellation",
    "refund_request",
  ]),
  description: z.string().trim().min(10, "Please describe the issue in detail").max(2000),
});
