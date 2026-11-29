"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight, ZoomIn, MessageCircle, Phone, ArrowRight, Sparkles, BedDouble, Waves, PartyPopper, Utensils, Building2 } from "lucide-react";

type CategoryId = "rooms" | "pool" | "banquet" | "dining" | "resort";

interface GalleryImage {
  id: string | number;
  url: string;
  title: string;
  category: CategoryId;
}

const INITIAL_IMAGES: GalleryImage[] = [
  // ── Resort & Grounds ──
  { id: "resort-1", url: "/images/main-front-facade.webp", title: "Resort Grand Facade & Entrance", category: "resort" },
  { id: "resort-2", url: "/images/hero-resort.jpg", title: "Resort Overview & Grounds", category: "resort" },
  { id: "resort-3", url: "/images/arrival-lobby.jpg", title: "Welcome Lobby & Front Desk", category: "resort" },
  { id: "resort-4", url: "/images/lobby.jpg", title: "Lobby Seating Lounge", category: "resort" },
  { id: "resort-5", url: "/images/fountain-court.jpg", title: "Fountain Courtyard & Pathways", category: "resort" },
  { id: "resort-6", url: "/images/parking.jpg", title: "Khargone's Largest Secure Parking Area", category: "resort" },
  { id: "resort-7", url: "/images/kids-play.jpg", title: "Kids Play & Family Recreation Area", category: "resort" },

  // ── Rooms & Suites ──
  { id: "room-1", url: "/images/room-classic.jpg", title: "Executive Room Interior", category: "rooms" },
  { id: "room-2", url: "/images/room-deluxe.jpg", title: "Deluxe King Bed Room", category: "rooms" },
  { id: "room-3", url: "/images/room-suite.jpg", title: "Luxury Suite Living Area", category: "rooms" },
  { id: "room-4", url: "/images/room-family.jpg", title: "Family Room Comfort", category: "rooms" },
  { id: "room-5", url: "/images/rooms/nakshatra1.jpeg", title: "Deluxe Room Modern Interior", category: "rooms" },
  { id: "room-6", url: "/images/rooms/nakshatra36.jpeg", title: "Executive Room Workspace", category: "rooms" },
  { id: "room-7", url: "/images/rooms/nakshatra54.jpeg", title: "Suite Room Living Quarters", category: "rooms" },
  { id: "room-8", url: "/images/rooms/nakshatra56.jpeg", title: "Premium Suite Bedroom", category: "rooms" },
  { id: "room-9", url: "/images/rooms/nakshatra58.jpeg", title: "Deluxe Comfort & Bath Amenities", category: "rooms" },

  // ── Swimming Pools ──
  { id: "pool-1", url: "/images/ground-floor-pool.jpg", title: "Ground-Floor Guest Swimming Pool", category: "pool" },
  { id: "pool-2", url: "/images/ground-floor-pool-gallery/nakshatra10.jpeg", title: "Guest Poolside Sun Deck", category: "pool" },
  { id: "pool-3", url: "/images/ground-floor-pool-gallery/nakshatra14.jpeg", title: "Daytime Family Pool Splash", category: "pool" },
  { id: "pool-4", url: "/images/ground-floor-pool-gallery/nakshatra24.jpeg", title: "Crystal Clear Pool Waters", category: "pool" },
  { id: "pool-5", url: "/images/private-rooftop-pool.jpg", title: "Exclusive Private Rooftop Pool", category: "pool" },
  { id: "pool-6", url: "/images/private-rooftop-pool-day.jpg", title: "Rooftop Pool Panoramic View", category: "pool" },
  { id: "pool-7", url: "/images/private-rooftop-pool-night.jpg", title: "Private Pool Starlit Evening", category: "pool" },
  { id: "pool-8", url: "/images/private-pool-gallery/nakshatra21.jpeg", title: "Private Pool Couple Suite", category: "pool" },

  // ── Banquets & Weddings ──
  { id: "banquet-1", url: "/images/grand-hall-gallery/nakshatra69.jpeg", title: "Nakshatra Grand Hall (5,500 sq ft)", category: "banquet" },
  { id: "banquet-2", url: "/images/wedding-garden.jpg", title: "Open-Air Wedding Celebration Lawns", category: "banquet" },
  { id: "banquet-3", url: "/images/grand-hall-gallery/nakshatra71.jpeg", title: "Grand Banquet Stage & Decor", category: "banquet" },
  { id: "banquet-4", url: "/images/banquet-hall.jpg", title: "Indoor AC Banquet Facility", category: "banquet" },
  { id: "banquet-5", url: "/images/banquet-setup.jpg", title: "Gala Dinner Banquet Table Setup", category: "banquet" },
  { id: "banquet-6", url: "/images/wedding.jpg", title: "Lush Destination Wedding Lawn", category: "banquet" },

  // ── Dining & Food ──
  { id: "dining-1", url: "/images/restaurant.jpg", title: "Nakshatra Multi-Cuisine Restaurant", category: "dining" },
  { id: "dining-2", url: "/images/signature-dining.jpg", title: "Chef's Signature Dining Ambience", category: "dining" },
  { id: "dining-3", url: "/images/restaurant-table.jpg", title: "Family Dining Seating", category: "dining" },
  { id: "dining-4", url: "/images/private-dining.jpg", title: "Exclusive Private Dining", category: "dining" },
  { id: "dining-5", url: "/images/celebration-table.jpg", title: "Occasion Celebration Feast", category: "dining" },
  { id: "dining-6", url: "/images/restaurant-gallery/nakshatra18.jpeg", title: "Fresh Culinary Delicacies", category: "dining" },
];

function normalizeCategory(cat: string = ""): CategoryId {
  const c = cat.toLowerCase();
  if (c.includes("room") || c.includes("suite") || c.includes("bed")) return "rooms";
  if (c.includes("pool")) return "pool";
  if (c.includes("banquet") || c.includes("wedding") || c.includes("hall") || c.includes("lawn")) return "banquet";
  if (c.includes("din") || c.includes("food") || c.includes("restaurant")) return "dining";
  return "resort";
}

const CATEGORIES = [
  { id: "all", label: "All Photos", icon: "✦" },
  { id: "rooms", label: "Rooms & Suites", icon: "🛏" },
  { id: "pool", label: "Swimming Pools", icon: "🏊" },
  { id: "banquet", label: "Banquets & Weddings", icon: "🎊" },
  { id: "dining", label: "Restaurant & Dining", icon: "🍽" },
  { id: "resort", label: "Resort & Grounds", icon: "🏨" },
] as const;

export function CloudinaryGallery() {
  const [images, setImages] = useState<GalleryImage[]>(INITIAL_IMAGES);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Touch swipe handling for mobile
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Fetch live CMS images from Supabase
  useEffect(() => {
    let isMounted = true;
    async function fetchLiveGallery() {
      try {
        const res = await fetch("/api/admin/cms");
        if (!res.ok) return;
        const data = await res.json();
        if (isMounted && Array.isArray(data.gallery) && data.gallery.length > 0) {
          const cmsImages: GalleryImage[] = data.gallery.map((g: any, index: number) => ({
            id: `cms-${g.id || index}`,
            url: g.url,
            title: g.title || "Nakshatra Hotel & Resort",
            category: normalizeCategory(g.category),
          }));

          setImages((prev) => {
            const cmsUrls = new Set(cmsImages.map((c) => c.url));
            const filteredLocal = prev.filter((item) => !cmsUrls.has(item.url));
            return [...cmsImages, ...filteredLocal];
          });
        }
      } catch {
        // Keep initial curated set
      }
    }

    fetchLiveGallery();
    return () => {
      isMounted = false;
    };
  }, []);

  // Filter images based on active tab
  const filtered = activeCategory === "all"
    ? images
    : images.filter((img) => img.category === activeCategory);

  const total = filtered.length;

  const prev = useCallback(() => {
    setLightboxIndex((curr) => {
      if (curr === null) return null;
      return (curr - 1 + total) % total;
    });
  }, [total]);

  const next = useCallback(() => {
    setLightboxIndex((curr) => {
      if (curr === null) return null;
      return (curr + 1) % total;
    });
  }, [total]);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIndex, closeLightbox, prev, next]);

  // Touch swipe detection for mobile lightbox
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = null;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const onTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const diff = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 45;

    if (diff > minSwipeDistance) {
      // Swiped left -> Next image
      next();
    } else if (diff < -minSwipeDistance) {
      // Swiped right -> Previous image
      prev();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  const currentImage = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <div className="cg-root">
      {/* ── HERO HEADER ── */}
      <section className="cg-hero-header">
        <p className="kicker cg-eyebrow">✦ NAKSHATRA HOTEL &amp; RESORT · KHARGONE</p>
        <h1 className="cg-title">
          Photo Gallery. <em>Real Moments.</em>
        </h1>
        <p className="cg-subtitle">
          Explore real photographs of our guest rooms, private pools, grand wedding banquet hall, multi-cuisine restaurant, and peaceful resort grounds in Khargone.
        </p>

        {/* Live counter badge */}
        <div style={{ marginTop: "1rem" }}>
          <span className="cg-count-badge">
            Showing {filtered.length} {activeCategory === "all" ? "total" : activeCategory} photographs
          </span>
        </div>
      </section>

      {/* ── STICKY CATEGORY FILTER BAR ── */}
      <div className="cg-filter-wrap">
        <div className="cg-filter-strip" role="tablist" aria-label="Filter gallery by category">
          {CATEGORIES.map((cat) => {
            const count = cat.id === "all"
              ? images.length
              : images.filter((i) => i.category === cat.id).length;

            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={activeCategory === cat.id}
                className={`cg-filter-pill ${activeCategory === cat.id ? "active" : ""}`}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setLightboxIndex(null);
                }}
              >
                <span className="cg-pill-emoji">{cat.icon}</span>
                <span>{cat.label}</span>
                <span className="cg-pill-count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── MOBILE-FRIENDLY RESPONSIVE GRID ── */}
      <main className="cg-grid-wrapper">
        <div className="cg-grid">
          {filtered.map((img, index) => (
            <article
              key={`${img.id}-${index}`}
              className="cg-grid-card"
              onClick={() => setLightboxIndex(index)}
              role="button"
              tabIndex={0}
              aria-label={`View ${img.title} in full screen`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setLightboxIndex(index);
                }
              }}
            >
              <div className="cg-card-media">
                <img
                  src={img.url}
                  alt={img.title}
                  loading={index < 6 ? "eager" : "lazy"}
                  onError={(e) => {
                    // Graceful fallback if any image URL fails
                    e.currentTarget.src = "/images/hero-resort.jpg";
                  }}
                />
                <span className="cg-card-zoom-badge" aria-hidden="true">
                  <ZoomIn size={16} />
                </span>
                <div className="cg-card-overlay">
                  <span className="cg-card-tag">{img.category.toUpperCase()}</span>
                  <h3 className="cg-card-title">{img.title}</h3>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* ── TOUCH & MOBILE FRIENDLY LIGHTBOX ── */}
      {lightboxIndex !== null && currentImage && (
        <div
          className="cg-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {/* Top Bar with Title, Counter & Close */}
          <div className="cg-lb-topbar">
            <div className="cg-lb-info">
              <span className="cg-lb-tag">{currentImage.category.toUpperCase()}</span>
              <h3 className="cg-lb-heading">{currentImage.title}</h3>
            </div>
            <div className="cg-lb-actions">
              <span className="cg-lb-counter">
                {lightboxIndex + 1} / {total}
              </span>
              <button
                className="cg-lb-close-btn"
                onClick={closeLightbox}
                aria-label="Close photo preview"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Navigation Arrows */}
          <button
            className="cg-lb-arrow cg-lb-prev"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label="Previous photograph"
          >
            <ChevronLeft size={28} />
          </button>

          <button
            className="cg-lb-arrow cg-lb-next"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Next photograph"
          >
            <ChevronRight size={28} />
          </button>

          {/* Main Photo Area */}
          <div className="cg-lb-image-container">
            <img
              src={currentImage.url}
              alt={currentImage.title}
              className="cg-lb-main-image"
              onError={(e) => {
                e.currentTarget.src = "/images/hero-resort.jpg";
              }}
            />
          </div>

          {/* Bottom Bar with Manager Contact */}
          <div className="cg-lb-bottombar">
            <p className="cg-lb-swipe-hint">Swipe left/right on mobile or use arrow keys</p>
            <a
              href={`https://wa.me/919425088369?text=Hello%20Nakshatra%20Hotel%20%26%20Resort%2C%20I%20saw%20this%20photo%20in%20your%20gallery%20(${encodeURIComponent(currentImage.title)})%20and%20would%20like%20to%20connect%20with%20the%20manager.`}
              target="_blank"
              rel="noreferrer"
              className="cg-lb-whatsapp-btn"
            >
              <MessageCircle size={16} /> Inquire with Manager on WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* ── CALL TO ACTION STRIP ── */}
      <section className="cg-cta-strip">
        <div className="cg-cta-content">
          <p className="kicker">✦ EXPERIENCE NAKSHATRA IN PERSON</p>
          <h2>
            Plan your visit to<br />
            <em>Nakshatra Hotel &amp; Resort.</em>
          </h2>
          <p>
            60 luxury rooms, ground-floor and rooftop swimming pools, 5,500 sq ft grand banquet hall, fine dining restaurant, and Khargone&apos;s largest secure parking.
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <a
              href="https://wa.me/919425088369?text=Hello%20Nakshatra%20Hotel%20%26%20Resort%2C%20I%20saw%20your%20photo%20gallery%20and%20would%20like%20to%20connect%20with%20the%20manager%20to%20inquire%20about%20a%20booking."
              target="_blank"
              rel="noreferrer"
              className="gold-button"
            >
              <MessageCircle size={16} /> Connect with Manager
            </a>
            <a href="tel:+919425088369" className="cg-call-btn">
              <Phone size={16} /> Call +91 94250 88369
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
