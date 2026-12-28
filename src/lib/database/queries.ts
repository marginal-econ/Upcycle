import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Category, CommissionRule, Product } from "@/types/database";

export async function getActiveCategories(): Promise<{ categories: Category[]; migrationMissing: boolean }> {
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("upscycle_categories")
      .select("*, attributes:upscycle_category_attributes(*)")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      const missing =
        error.code === "42P01" ||
        error.message?.includes("does not exist") ||
        error.message?.includes("schema cache");
      return { categories: [], migrationMissing: missing };
    }
    return { categories: (data || []) as Category[], migrationMissing: false };
  } catch {
    return { categories: [], migrationMissing: false };
  }
}

// Explicit public projection: NEVER include seller_id or internal moderation fields
// so seller/supplier identity cannot be revealed or correlated by buyers.
const PUBLIC_PRODUCT_FIELDS = `
  id,
  school_id,
  category_id,
  subcategory_id,
  listing_code,
  title,
  slug,
  brand,
  model,
  description,
  condition_declared,
  seller_quality_rating,
  verifier_quality_rating,
  verifier_rating_agreement,
  defects_disclosure,
  defect_notes,
  accessories_included,
  asking_price,
  display_price,
  verification_status,
  status,
  is_featured,
  is_unique_find,
  published_at,
  view_count,
  created_at,
  updated_at
`;

export async function getMarketplaceProducts(params?: {
  categorySlug?: string;
  search?: string;
  condition?: string;
  minRating?: number;
  minPrice?: number;
  maxPrice?: number;
  verifiedOnly?: boolean;
  sort?: "newest" | "oldest" | "price_asc" | "price_desc";
  limit?: number;
  featuredOnly?: boolean;
  uniqueOnly?: boolean;
}): Promise<{ products: Product[]; migrationMissing: boolean }> {
  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("upscycle_products")
      .select(`
        ${PUBLIC_PRODUCT_FIELDS},
        category:upscycle_categories(id, name, slug, icon_name, default_commission_rate),
        images:upscycle_product_images(id, storage_path, public_url, alt_text, sort_order, is_primary, is_verifier_photo),
        attributes:upscycle_product_attributes(attribute_name, attribute_value)
      `)
      .in("status", ["available", "reserved"]);

    if (params?.featuredOnly) query = query.eq("is_featured", true);
    if (params?.uniqueOnly) query = query.eq("is_unique_find", true);
    if (params?.condition) query = query.eq("condition_declared", params.condition);
    if (params?.minRating) query = query.gte("seller_quality_rating", params.minRating);
    if (params?.minPrice !== undefined) query = query.gte("display_price", params.minPrice);
    if (params?.maxPrice !== undefined) query = query.lte("display_price", params.maxPrice);
    if (params?.verifiedOnly) {
      query = query.in("verification_status", ["approved", "approved_with_corrections"]);
    }
    if (params?.search) {
      const tokens = params.search
        .replace(/[,()%_]/g, " ")
        .trim()
        .split(/\s+/)
        .filter((t) => t.length >= 2)
        .slice(0, 5);
      for (const t of tokens) {
        query = query.or(
          `title.ilike.%${t}%,description.ilike.%${t}%,brand.ilike.%${t}%,model.ilike.%${t}%,listing_code.ilike.%${t}%`
        );
      }
    }

    switch (params?.sort) {
      case "oldest":
        query = query.order("created_at", { ascending: true });
        break;
      case "price_asc":
        query = query.order("asking_price", { ascending: true });
        break;
      case "price_desc":
        query = query.order("asking_price", { ascending: false });
        break;
      default:
        query = query.order("created_at", { ascending: false });
        break;
    }

    if (params?.limit) query = query.limit(params.limit);

    const { data, error } = await query;
    if (error) {
      const missing =
        error.code === "42P01" ||
        error.message?.includes("does not exist") ||
        error.message?.includes("schema cache");
      return { products: [], migrationMissing: missing };
    }

    let items = (data || []) as unknown as Product[];
    if (params?.categorySlug) {
      items = items.filter((p) => p.category?.slug === params.categorySlug);
    }

    return { products: items, migrationMissing: false };
  } catch {
    return { products: [], migrationMissing: false };
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("upscycle_products")
      .select(`
        ${PUBLIC_PRODUCT_FIELDS},
        category:upscycle_categories(id, name, slug, icon_name, default_commission_rate),
        images:upscycle_product_images(id, storage_path, public_url, alt_text, sort_order, is_primary, is_verifier_photo),
        attributes:upscycle_product_attributes(attribute_name, attribute_value),
        assessments:upscycle_product_condition_assessments(assessor_type, rating, condition_label, defects, notes, created_at)
      `)
      .eq("slug", slug)
      .maybeSingle();

    if (error || !data) return null;
    return data as unknown as Product;
  } catch {
    return null;
  }
}

export async function getActiveCommissionRules(): Promise<CommissionRule[]> {
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("upscycle_commission_rules")
      .select("*, category:upscycle_categories(id, name, slug)")
      .eq("is_active", true)
      .order("is_global_default", { ascending: false });

    if (error) return [];
    return (data || []) as CommissionRule[];
  } catch {
    return [];
  }
}
