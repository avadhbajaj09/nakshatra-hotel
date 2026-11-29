import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin, jsonError, throwIfSupabaseError } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();

    const [roomsRes, dishesRes, banquetsRes, settingsRes, galleryRes, enquiriesRes] =
      await Promise.all([
        supabase.from("rooms").select("*").order("sort_order").order("id"),
        supabase.from("restaurant_dishes").select("*").order("category").order("sort_order"),
        supabase.from("banquet_packages").select("*").order("sort_order"),
        supabase.from("hotel_settings").select("*").eq("key", "primary").maybeSingle(),
        supabase.from("gallery_images").select("*").order("sort_order").order("id"),
        supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(50),
      ]);

    throwIfSupabaseError(roomsRes.error);
    throwIfSupabaseError(dishesRes.error);
    throwIfSupabaseError(banquetsRes.error);
    throwIfSupabaseError(settingsRes.error);

    return NextResponse.json({
      rooms: roomsRes.data || [],
      dishes: dishesRes.data || [],
      banquets: banquetsRes.data || [],
      settings: settingsRes.data || null,
      gallery: galleryRes.data || [],
      enquiries: enquiriesRes.data || [],
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await req.json();
    const { action } = body;

    let error: { message: string } | null = null;

    if (action === "update-room") {
      const { id, name, eyebrow, description, rate, total_rooms, max_guests, bed, size, image, gallery, active } = body;
      ({ error } = await supabase
        .from("rooms")
        .update({
          name: String(name),
          eyebrow: String(eyebrow || ""),
          description: String(description || ""),
          rate: Number(rate),
          total_rooms: Number(total_rooms),
          max_guests: Number(max_guests),
          bed: String(bed || "1 double bed"),
          size: String(size || "324 sq ft"),
          image: String(image || ""),
          gallery: Array.isArray(gallery) ? gallery : [],
          active: Boolean(active),
          updated_at: new Date().toISOString(),
        })
        .eq("id", Number(id)));
    } else if (action === "update-settings") {
      const { phone, whatsapp, email, checkin_time, checkout_time, address, announcement, announcement_active } = body;
      ({ error } = await supabase
        .from("hotel_settings")
        .upsert(
          {
            key: "primary",
            phone: String(phone),
            whatsapp: String(whatsapp),
            email: String(email),
            checkin_time: String(checkin_time),
            checkout_time: String(checkout_time),
            address: String(address),
            announcement: String(announcement),
            announcement_active: Boolean(announcement_active),
            updated_at: new Date().toISOString(),
          },
          { onConflict: "key" }
        ));
    } else if (action === "save-dish") {
      const { id, category, name, description, price, is_veg, is_bestseller, active } = body;
      if (id) {
        ({ error } = await supabase
          .from("restaurant_dishes")
          .update({
            category: String(category),
            name: String(name),
            description: String(description || ""),
            price: Number(price),
            is_veg: Boolean(is_veg),
            is_bestseller: Boolean(is_bestseller),
            active: Boolean(active !== false),
            updated_at: new Date().toISOString(),
          })
          .eq("id", Number(id)));
      } else {
        ({ error } = await supabase.from("restaurant_dishes").insert({
          category: String(category),
          name: String(name),
          description: String(description || ""),
          price: Number(price),
          is_veg: Boolean(is_veg),
          is_bestseller: Boolean(is_bestseller),
          active: true,
        }));
      }
    } else if (action === "delete-dish") {
      const { id } = body;
      ({ error } = await supabase.from("restaurant_dishes").delete().eq("id", Number(id)));
    } else if (action === "update-banquet") {
      const { id, title, subtitle, capacity, rental_price, veg_plate_price, nonveg_plate_price, inclusions, image_url } = body;
      ({ error } = await supabase
        .from("banquet_packages")
        .update({
          title: String(title),
          subtitle: String(subtitle || ""),
          capacity: String(capacity),
          rental_price: String(rental_price || ""),
          veg_plate_price: String(veg_plate_price || ""),
          nonveg_plate_price: String(nonveg_plate_price || ""),
          inclusions: Array.isArray(inclusions) ? inclusions : [],
          image_url: String(image_url || ""),
          updated_at: new Date().toISOString(),
        })
        .eq("id", Number(id)));
    } else if (action === "add-gallery") {
      const { category, title, url } = body;
      ({ error } = await supabase.from("gallery_images").insert({
        category: String(category || "Resort"),
        title: String(title || ""),
        url: String(url),
      }));
    } else if (action === "delete-gallery") {
      const { id } = body;
      ({ error } = await supabase.from("gallery_images").delete().eq("id", Number(id)));
    } else {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    throwIfSupabaseError(error);

    // Revalidate paths across website for instant updates
    try {
      revalidatePath("/", "layout");
    } catch {
      // Ignored in build time
    }

    return NextResponse.json({ success: true, message: "Changes saved and live on website!" });
  } catch (error) {
    return jsonError(error);
  }
}
