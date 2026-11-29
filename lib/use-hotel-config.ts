"use client";

import { useEffect, useState } from "react";
import type { Room } from "@/lib/content";

export type PublicRoomConfig = {
  slug: string;
  name: string;
  eyebrow?: string;
  description: string;
  rate?: number;
  base_price?: number;
  total_rooms?: number;
  max_guests?: number;
  bed?: string;
  size?: string;
  active: boolean;
  image?: string;
  featured_image_url?: string;
  gallery?: string[];
  gallery_image_urls?: string[];
};
export type PublicMealConfig = { slug: string; name: string; price_per_guest: number; description: string; active: boolean };
export type PublicAvailability = { room_slug: string; available_rooms: number; price_override: number | null };
type PublicHotelConfig = { rooms: PublicRoomConfig[]; meals?: PublicMealConfig[]; availability?: PublicAvailability[] };

export function useHotelConfig(checkIn?: string, checkOut?: string) {
  const [config, setConfig] = useState<PublicHotelConfig | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/admin/cms`, { signal: controller.signal, cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Hotel configuration unavailable")))
      .then((result: { rooms: PublicRoomConfig[] }) => setConfig({ rooms: result.rooms }))
      .catch((error: unknown) => { if (!(error instanceof DOMException && error.name === "AbortError")) setConfig(null); });
    return () => controller.abort();
  }, [checkIn, checkOut]);
  return config;
}

export function configuredMealAddons(meals: PublicMealConfig[] | undefined) {
  const price = (slug: string) => meals?.find((meal) => meal.slug === slug && meal.active)?.price_per_guest;
  const breakfast = price("breakfast");
  const lunch = price("lunch");
  const dinner = price("dinner");
  return { breakfast, halfBoard: breakfast !== undefined && (lunch !== undefined || dinner !== undefined) ? breakfast + Math.min(lunch ?? Infinity, dinner ?? Infinity) : undefined, fullBoard: breakfast !== undefined && lunch !== undefined && dinner !== undefined ? breakfast + lunch + dinner : undefined };
}

export function configuredRoom(room: Room, roomConfigs: PublicRoomConfig[] | undefined): Room {
  const live = roomConfigs?.find((item) => item.slug === room.slug);
  if (!live) return room;
  return {
    ...room,
    name: live.name || room.name,
    eyebrow: live.eyebrow || room.eyebrow,
    description: live.description || room.description,
    rate: live.rate || live.base_price || room.rate,
    maxGuests: live.max_guests || room.maxGuests,
    bed: live.bed || room.bed,
    size: live.size || room.size,
    image: live.image || live.featured_image_url || room.image,
    gallery: live.gallery?.length ? live.gallery : live.gallery_image_urls?.length ? live.gallery_image_urls : room.gallery,
  };
}
