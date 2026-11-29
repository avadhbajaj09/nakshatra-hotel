"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, differenceInCalendarDays, format } from "date-fns";
import { ArrowRight, Bath, BedDouble, CalendarDays, Camera, Check, ChevronLeft, ChevronRight, Coffee, Minus, Plus, ShieldCheck, Sparkles, Users, Wifi } from "lucide-react";
import { mealPlans, roomAmenities, type Room } from "@/lib/content";
import { configuredMealAddons, configuredRoom, useHotelConfig } from "@/lib/use-hotel-config";

export function RoomProductPage({ room }: { room: Room }) {
  const params = useSearchParams();
  const today = format(new Date(), "yyyy-MM-dd");
  const defaultOut = format(addDays(new Date(), 1), "yyyy-MM-dd");
  const [activeImage, setActiveImage] = useState(0);
  const [checkIn, setCheckIn] = useState(params.get("in") || today);
  const [checkOut, setCheckOut] = useState(params.get("out") || defaultOut);
  const [guests, setGuests] = useState(Math.min(room.maxGuests, Math.max(1, Number(params.get("guests")) || 2)));
  const [planSlug, setPlanSlug] = useState(params.get("plan") || "breakfast");
  const touchStart = useRef<number | null>(null);
  const config = useHotelConfig(checkIn, checkOut);
  const liveRoom = config?.rooms.find((item) => item.slug === room.slug);
  const mealAddons = configuredMealAddons(config?.meals);
  const configured = configuredRoom(room, config?.rooms);
  const effectiveRoom = { ...configured, rate: config?.availability?.find((item) => item.room_slug === room.slug)?.price_override || liveRoom?.base_price || configured.rate };
  const liveMealPlans = mealPlans.map((item) => ({ ...item, addonPerGuest: item.slug === "breakfast" ? mealAddons.breakfast ?? item.addonPerGuest : item.slug === "half-board" ? mealAddons.halfBoard ?? item.addonPerGuest : item.slug === "full-board" ? mealAddons.fullBoard ?? item.addonPerGuest : item.addonPerGuest }));

  useEffect(() => {
    if (activeImage >= effectiveRoom.gallery.length) setActiveImage(0);
  }, [activeImage, effectiveRoom.gallery.length]);

  const plan = liveMealPlans.find((item) => item.slug === planSlug) || liveMealPlans[1];
  const nights = useMemo(() => Math.max(1, differenceInCalendarDays(new Date(checkOut), new Date(checkIn))), [checkIn, checkOut]);
  const nightly = effectiveRoom.rate + plan.addonPerGuest * guests;
  const listNightly = Math.round(nightly / (1 - plan.discount / 100));
  const stayTotal = nightly * nights;

  const showImage = (direction: number) => setActiveImage((current) => (current + direction + effectiveRoom.gallery.length) % effectiveRoom.gallery.length);
  const checkoutHref = `/booking/checkout?room=${room.slug}&in=${checkIn}&out=${checkOut}&guests=${guests}&plan=${plan.slug}`;

  return <main className="room-product">
    <section className="room-product-shell">
      <nav className="room-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/rooms">Rooms</Link><span>/</span><b>{room.name}</b></nav>

      <div className="room-product-heading">
        <div><p className="kicker">{room.eyebrow}</p><h1>{effectiveRoom.name}</h1><p>{effectiveRoom.description}</p></div>
        <div className="room-photo-proof"><span>✦</span><div><b>{effectiveRoom.gallery.length} real photos</b><small>From Nakshatra Hotel &amp; Resort</small></div></div>
      </div>

      <div className="room-product-grid">
        <div className="room-product-main">
          <section className="room-gallery" aria-label={`${room.name} photo gallery`}>
            <div className="room-gallery-stage" onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }} onTouchEnd={(event) => { if (touchStart.current === null) return; const distance = event.changedTouches[0].clientX - touchStart.current; if (Math.abs(distance) > 45) showImage(distance > 0 ? -1 : 1); touchStart.current = null; }}>
              <img src={effectiveRoom.gallery[activeImage]} alt={`${effectiveRoom.name} photo ${activeImage + 1} of ${effectiveRoom.gallery.length}`}/>
              <div className="gallery-count"><Camera/> PHOTO GALLERY</div>
              <button type="button" className="gallery-prev" onClick={() => showImage(-1)} aria-label="Previous room photo"><ChevronLeft/></button>
              <button type="button" className="gallery-next" onClick={() => showImage(1)} aria-label="Next room photo"><ChevronRight/></button>
            </div>
            <div className="room-thumbnails" role="tablist" aria-label="Choose a room photo">
              {effectiveRoom.gallery.map((image, index) => <button type="button" role="tab" aria-selected={activeImage === index} key={`${image}-${index}`} className={activeImage === index ? "active" : ""} onClick={() => setActiveImage(index)}><img src={image} alt=""/></button>)}
            </div>
          </section>

          <section className="room-facts-panel">
            <div><BedDouble/><span><small>BED</small><b>{room.bed}</b></span></div>
            <div><Users/><span><small>OCCUPANCY</small><b>Up to {effectiveRoom.maxGuests} guests</b></span></div>
            <div><Sparkles/><span><small>SPACE</small><b>{room.size}</b></span></div>
            <div><Bath/><span><small>BATHROOM</small><b>Private bathroom</b></span></div>
          </section>

          <section className="room-story-copy">
            <p className="kicker">YOUR PRIVATE RETREAT</p>
            <h2>Everything you need.<br/><em>Nothing you do not.</em></h2>
            <p>Settle into a clean, considered room supported by the practical comforts that make a stay feel easy. Choose your dates, select a dining plan for every guest and keep the rest of the experience beautifully simple.</p>
            <div className="room-trust-row"><span><ShieldCheck/> Flexible cancellation</span><span><Wifi/> Fast WiFi</span><span><Coffee/> Guest-based meal plans</span></div>
          </section>

          <section className="room-amenities-panel">
            <div><p className="kicker">ROOM AMENITIES</p><h2>Comfort, thoughtfully included.</h2></div>
            <div className="room-amenities-grid">{roomAmenities.map((amenity) => <span key={amenity}><Check/>{amenity}</span>)}</div>
          </section>

        </div>

        <aside className="room-booking-card">
          <div className="direct-rate-label"><span>DIRECT INQUIRY</span><b>Fast Response</b></div>
          <div className="room-card-price"><small>Rate &amp; Availability</small><span><b>Inquire on WhatsApp</b></span><p>For {guests} {guests === 1 ? "guest" : "guests"} · direct hotel confirmation</p></div>

          <div className="product-date-grid">
            <label><span>Check in</span><div><CalendarDays/><input type="date" min={today} value={checkIn} onChange={(event) => { setCheckIn(event.target.value); if (event.target.value >= checkOut) setCheckOut(format(addDays(event.target.value, 1), "yyyy-MM-dd")); }}/></div></label>
            <label><span>Check out</span><div><CalendarDays/><input type="date" min={checkIn} value={checkOut} onChange={(event) => setCheckOut(event.target.value)}/></div></label>
          </div>

          <div className="product-guests"><span>Guests</span><div><button type="button" onClick={() => setGuests(Math.max(1, guests - 1))} aria-label="Remove one guest"><Minus/></button><b>{guests}</b><button type="button" onClick={() => setGuests(Math.min(effectiveRoom.maxGuests, guests + 1))} aria-label="Add one guest"><Plus/></button><small>Maximum {effectiveRoom.maxGuests}</small></div></div>

          <fieldset className="meal-plan-picker"><legend>Choose stay package</legend>{liveMealPlans.map((item) => {
            return <button type="button" key={item.slug} className={plan.slug === item.slug ? "selected" : ""} onClick={() => setPlanSlug(item.slug)}><span className="plan-radio">{plan.slug === item.slug && <Check/>}</span><span><b>{item.shortName}</b><small>{item.description}</small></span></button>;
          })}</fieldset>

          <button type="button" className="gold-button product-checkout" onClick={() => {
            const msg = `Hello Nakshatra Hotel %26 Resort, I would like to connect with the manager to book the ${encodeURIComponent(effectiveRoom.name)} from ${format(new Date(checkIn), "dd MMM yyyy")} to ${format(new Date(checkOut), "dd MMM yyyy")} for ${guests} guests (${encodeURIComponent(plan.name)}).`;
            window.open(`https://wa.me/919425088369?text=${msg}`, "_blank");
          }}>Inquire &amp; Book on WhatsApp <ArrowRight/></button>
          <p className="product-assurance"><ShieldCheck/> Direct WhatsApp inquiry. Contact our team instantly.</p>
        </aside>
      </div>
    </section>
  </main>;
}
