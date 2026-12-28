export type RoleSlug =
  | "super_admin"
  | "school_admin"
  | "inventory_operator"
  | "verification_operator"
  | "pos_operator"
  | "seller"
  | "buyer"
  | "guardian";

export type ConditionDeclared = "new_unused" | "like_new" | "good" | "fair" | "poor";

export type ProductStatus =
  | "draft"
  | "awaiting_deposit"
  | "received"
  | "awaiting_verification"
  | "under_verification"
  | "approved"
  | "available"
  | "reserved"
  | "sold"
  | "awaiting_handover"
  | "returned_to_seller"
  | "archived"
  | "rejected";

export type VerificationStatus =
  | "draft"
  | "pending_deposit"
  | "received"
  | "under_verification"
  | "approved"
  | "approved_with_corrections"
  | "rejected"
  | "further_review";

export interface Profile {
  id: string;
  school_id: string | null;
  email: string;
  full_name: string;
  grade_or_department: string | null;
  student_identifier: string | null;
  avatar_url: string | null;
  is_minor: boolean;
  account_status: "pending_verification" | "active" | "suspended" | "deletion_requested";
  community_verified: boolean;
  guardian_consent_required: boolean;
  roles?: RoleSlug[];
  created_at: string;
}

export interface CategoryAttribute {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  field_type: "text" | "number" | "select" | "multiselect" | "boolean" | "date" | "measurement" | "structured";
  options: string[];
  unit?: string | null;
  placeholder?: string | null;
  is_required: boolean;
  is_filterable: boolean;
  sort_order: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  icon_name: string | null;
  sort_order: number;
  is_active: boolean;
  default_commission_rate: number | null;
  attributes?: CategoryAttribute[];
  product_count?: number;
}

export interface ProductImage {
  id: string;
  product_id: string;
  storage_path: string;
  public_url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
  is_verifier_photo: boolean;
}

export interface ConditionAssessment {
  assessor_type: "seller" | "verifier";
  rating: number;
  condition_label: ConditionDeclared;
  defects: string[];
  notes: string;
  created_at: string;
}

export interface Product {
  assessments?: ConditionAssessment[];
  id: string;
  school_id: string | null;
  seller_id?: string;
  category_id: string;
  subcategory_id: string | null;
  listing_code: string;
  title: string;
  slug: string;
  brand: string | null;
  model: string | null;
  description: string;
  condition_declared: ConditionDeclared;
  seller_quality_rating: number;
  verifier_quality_rating: number | null;
  verifier_rating_agreement: "agree" | "adjusted" | "disagree" | null;
  defects_disclosure: string[];
  defect_notes: string;
  accessories_included: string;
  asking_price: number;
  display_price: number | null;
  commission_rate_preview?: number | null;
  ownership_declared?: boolean;
  deposit_confirmed?: boolean;
  verification_status: VerificationStatus;
  moderation_status?: "clear" | "flagged" | "blocked" | "reviewed";
  moderation_reason?: string | null;
  status: ProductStatus;
  is_featured: boolean;
  is_unique_find: boolean;
  is_demo?: boolean;
  published_at: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
  category?: Category;
  images?: ProductImage[];
  attributes?: { attribute_name: string; attribute_value: string }[];
  inventory_code?: string | null;
}

export interface PriceBreakdown {
  asking_price: number;
  commission_rate: number;
  commission_rule_id: string | null;
  minimum_fee: number;
  commission_amount: number;
  buyer_total: number;
  seller_receives: number;
}

export interface CommissionRule {
  id: string;
  category_id: string | null;
  name: string;
  rate_percent: number;
  minimum_fee: number;
  is_global_default: boolean;
  is_active: boolean;
  effective_from: string;
  effective_to: string | null;
  category?: { id: string; name: string; slug: string } | null;
}

export interface Reservation {
  id: string;
  reservation_code: string;
  product_id: string;
  inventory_item_id: string | null;
  buyer_id: string;
  seller_id: string;
  seller_asking_price: number;
  commission_rate_snapshot: number;
  commission_amount: number;
  total_price: number;
  status: "active" | "converted" | "cancelled" | "expired" | "declined";
  expires_at: string;
  viewing_instructions: string;
  created_at: string;
  product?: Partial<Product>;
}

export interface Order {
  id: string;
  order_number: string;
  buyer_id: string;
  reservation_id: string | null;
  channel: "online" | "in_person_pos";
  payment_method: "online_gateway" | "sandbox" | "cash" | "upi_pos" | "card_pos";
  subtotal_seller_amount: number;
  commission_total: number;
  total_amount: number;
  amount_received: number | null;
  change_given: number | null;
  currency: string;
  status: string;
  paid_at: string | null;
  created_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  seller_id: string;
  product_title_snapshot: string;
  category_name_snapshot: string;
  seller_asking_price: number;
  commission_rate_snapshot: number;
  commission_amount: number;
  buyer_line_total: number;
  seller_net_payable: number;
  settlement_status: string;
  created_at: string;
}

export const CONDITION_LABELS: Record<ConditionDeclared, string> = {
  new_unused: "New / Unused",
  like_new: "Like New",
  good: "Good",
  fair: "Fair",
  poor: "Poor",
};

export const DEFECT_OPTIONS = [
  "Minor scratches",
  "Visible wear",
  "Missing accessories/parts",
  "Cosmetic dent or mark",
  "Functional quirk",
  "Packaging worn/missing",
];

export const QUALITY_RATING_GUIDE: Record<number, { label: string; description: string }> = {
  5: { label: "Excellent", description: "Virtually untouched, flawless finish, works perfectly." },
  4: { label: "Very Good", description: "Light signs of careful use; no functional defects." },
  3: { label: "Good", description: "Noticeable everyday wear but clean and fully usable." },
  2: { label: "Fair", description: "Visible wear, scuffs, or minor flaws disclosed below." },
  1: { label: "Poor", description: "Heavy wear or partial damage; best for parts or DIY." },
};

export const STATUS_META: Record<string, { label: string; tone: "green" | "amber" | "red" | "blue" | "slate" }> = {
  draft: { label: "Draft", tone: "slate" },
  awaiting_deposit: { label: "Awaiting Deposit", tone: "amber" },
  pending_deposit: { label: "Pending Deposit", tone: "amber" },
  received: { label: "Received", tone: "blue" },
  awaiting_verification: { label: "Awaiting Verification", tone: "amber" },
  under_verification: { label: "Under Verification", tone: "blue" },
  approved: { label: "Approved", tone: "green" },
  approved_with_corrections: { label: "Approved (Corrected)", tone: "green" },
  further_review: { label: "Further Review", tone: "amber" },
  available: { label: "Available", tone: "green" },
  reserved: { label: "Reserved", tone: "amber" },
  sold: { label: "Sold", tone: "blue" },
  awaiting_handover: { label: "Awaiting Handover", tone: "blue" },
  returned_to_seller: { label: "Returned to Seller", tone: "slate" },
  archived: { label: "Archived", tone: "slate" },
  rejected: { label: "Rejected", tone: "red" },
  active: { label: "Active", tone: "green" },
  converted: { label: "Converted to Sale", tone: "blue" },
  cancelled: { label: "Cancelled", tone: "red" },
  expired: { label: "Expired", tone: "slate" },
  paid: { label: "Paid", tone: "green" },
  completed: { label: "Completed", tone: "green" },
  pending: { label: "Pending", tone: "amber" },
  failed: { label: "Failed", tone: "red" },
  open: { label: "Open", tone: "amber" },
};
