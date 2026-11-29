import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { createClient } from "@/lib/supabase/server";
import { normalizePhone } from "@/lib/phone-utils";

export async function GET(req: Request) {
  try {
    const supabaseUser = await createClient();
    const {
      data: { user },
    } = await supabaseUser.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    const supabase = getSupabaseAdmin();
    let query = supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });

    if (status && status !== "all") {
      query = query.eq("status", status);
    }

    if (q) {
      query = query.or(`guest_name.ilike.%${q}%,phone_digits.ilike.%${q}%,reference.ilike.%${q}%,room_name.ilike.%${q}%`);
    }

    const { data, error } = await query.limit(100);

    if (error) {
      console.error("[api/admin/bookings] GET Error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ bookings: data || [] });
  } catch (err: unknown) {
    console.error("[api/admin/bookings] Unexpected error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const supabaseUser = await createClient();
    const {
      data: { user },
    } = await supabaseUser.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || !body.guest_name || !body.phone || !body.check_in_date || !body.check_out_date) {
      return NextResponse.json(
        { error: "Guest name, phone, check-in date, and check-out date are required." },
        { status: 400 }
      );
    }

    const normalized = normalizePhone(body.phone);
    if (!normalized) {
      return NextResponse.json(
        { error: "Please provide a valid 10-digit WhatsApp number." },
        { status: 400 }
      );
    }

    const { e164: phone_e164, digits: phone_digits } = normalized;
    const reference = "NAK-" + Math.floor(100000 + Math.random() * 900000);
    const supabase = getSupabaseAdmin();

    const bookingPayload = {
      lead_id: body.lead_id || null,
      guest_name: String(body.guest_name).trim(),
      phone_e164,
      phone_digits,
      type: body.type || "room",
      check_in_date: body.check_in_date,
      check_out_date: body.check_out_date,
      details: body.details || `Stay from ${body.check_in_date} to ${body.check_out_date}`,
      room_name: body.room_name || "Executive Room",
      room_slug: body.room_slug || "executive-room",
      guests: Number(body.guests) || 2,
      total: Number(body.total) || 0,
      requests: body.requests || "",
      status: "confirmed",
      marketing_opt_in: body.marketing_opt_in !== false,
      opted_out: false,
      reference,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data: newBooking, error: insertErr } = await supabase
      .from("bookings")
      .insert(bookingPayload)
      .select("*")
      .single();

    if (insertErr || !newBooking) {
      console.error("[api/admin/bookings] Insert Error:", insertErr);
      return NextResponse.json({ error: insertErr?.message || "Failed to create booking" }, { status: 500 });
    }

    // If linked from a lead, mark lead as contacted
    if (body.lead_id) {
      await supabase
        .from("leads")
        .update({ status: "contacted", updated_at: new Date().toISOString() })
        .eq("id", body.lead_id);
    }

    return NextResponse.json({
      ok: true,
      booking: newBooking,
      reference,
    });
  } catch (err: unknown) {
    console.error("[api/admin/bookings] POST Unexpected error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const supabaseUser = await createClient();
    const {
      data: { user },
    } = await supabaseUser.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || !body.id) {
      return NextResponse.json({ error: "Booking ID is required." }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();

    // Action 1: Resend confirmation (Direct WhatsApp)
    if (body.action === "resend-confirmation") {
      return NextResponse.json({ ok: true, message: "Booking confirmed. Direct WhatsApp contact available." });
    }

    // Action 2: Update status
    if (body.status) {
      const { error } = await supabase
        .from("bookings")
        .update({
          status: body.status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", body.id);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err: unknown) {
    console.error("[api/admin/bookings] PATCH Unexpected error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
