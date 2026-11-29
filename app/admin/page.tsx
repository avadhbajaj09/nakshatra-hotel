"use client";

import { useEffect, useState } from "react";
import {
  BedDouble,
  UtensilsCrossed,
  PartyPopper,
  Camera,
  Settings,
  Save,
  Plus,
  Trash2,
  Check,
  AlertCircle,
  Loader2,
  ExternalLink,
  Sparkles,
  IndianRupee,
  Eye,
  RefreshCw,
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Clock,
  Layers,
  Pencil,
  X,
  ZoomIn,
  Image as ImageIcon,
} from "lucide-react";

interface Room {
  id: number;
  slug: string;
  name: string;
  eyebrow: string;
  description: string;
  rate: number;
  total_rooms: number;
  max_guests: number;
  bed: string;
  size: string;
  image: string;
  gallery: string[];
  features: string[];
  active: boolean;
}

interface Dish {
  id?: number;
  category: string;
  name: string;
  description: string;
  price: number;
  is_veg: boolean;
  is_bestseller: boolean;
  active?: boolean;
}

interface Banquet {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  capacity: string;
  rental_price: string;
  veg_plate_price: string;
  nonveg_plate_price: string;
  inclusions: string[];
  image_url: string;
}

interface HotelSettings {
  phone: string;
  whatsapp: string;
  email: string;
  checkin_time: string;
  checkout_time: string;
  address: string;
  announcement: string;
  announcement_active: boolean;
}

interface GalleryImage {
  id: number;
  category: string;
  title: string;
  url: string;
}

type TabType = "rooms" | "restaurant" | "banquet" | "gallery" | "settings";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>("rooms");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Data states
  const [rooms, setRooms] = useState<Room[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [banquets, setBanquets] = useState<Banquet[]>([]);
  const [settings, setSettings] = useState<HotelSettings>({
    phone: "+91-94250-88369",
    whatsapp: "919479793778",
    email: "nakshtraweddings@gmail.com",
    checkin_time: "12:00 PM",
    checkout_time: "10:00 AM",
    address: "Sanawad Rd, Jaitapur, Near D-Mart, Khargone, Madhya Pradesh 451001",
    announcement: "Special direct booking benefits on WhatsApp. Gateway stay for Maheshwar & Omkareshwar.",
    announcement_active: true,
  });
  const [gallery, setGallery] = useState<GalleryImage[]>([]);

  // Room selected for editing
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);

  // Dish editing state
  const [editingDish, setEditingDish] = useState<Dish | null>(null);

  // Room photo add input
  const [newRoomPhoto, setNewRoomPhoto] = useState("");

  // Gallery filter & modal preview
  const [galleryFilter, setGalleryFilter] = useState("all");
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // New Dish Modal / State
  const [newDish, setNewDish] = useState<Dish>({
    category: "Paneer Specials",
    name: "",
    description: "",
    price: 250,
    is_veg: true,
    is_bestseller: false,
  });
  const [showAddDish, setShowAddDish] = useState(false);

  // New Gallery Image State
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [newGalleryCategory, setNewGalleryCategory] = useState("Resort");
  const [newGalleryTitle, setNewGalleryTitle] = useState("");

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setNotice({ text, type });
    setTimeout(() => setNotice(null), 3500);
  };

  const loadCmsData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/cms");
      const data = await res.json();
      if (res.ok) {
        setRooms(data.rooms || []);
        setDishes(data.dishes || []);
        setBanquets(data.banquets || []);
        if (data.settings) setSettings(data.settings);
        setGallery(data.gallery || []);
      } else {
        showToast(data.error || "Failed to load hotel content", "error");
      }
    } catch {
      showToast("Network error loading dashboard", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCmsData();
  }, []);

  // Update Room
  const handleSaveRoom = async (room: Room) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update-room", ...room }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Room updated successfully!");
        setEditingRoom(null);
        await loadCmsData();
      } else {
        showToast(data.error || "Failed to update room", "error");
      }
    } catch {
      showToast("Error updating room", "error");
    } finally {
      setSaving(false);
    }
  };

  // Update Settings
  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update-settings", ...settings }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Hotel settings updated & live!");
      } else {
        showToast(data.error || "Failed to save settings", "error");
      }
    } catch {
      showToast("Error saving settings", "error");
    } finally {
      setSaving(false);
    }
  };

  // Save / Add Dish
  const handleSaveDish = async (dish: Dish) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save-dish", ...dish }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Dish saved successfully!");
        setShowAddDish(false);
        setEditingDish(null);
        setNewDish({ category: "Paneer Specials", name: "", description: "", price: 250, is_veg: true, is_bestseller: false });
        await loadCmsData();
      } else {
        showToast(data.error || "Failed to save dish", "error");
      }
    } catch {
      showToast("Error saving dish", "error");
    } finally {
      setSaving(false);
    }
  };

  // Delete Dish
  const handleDeleteDish = async (id: number) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete-dish", id }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Dish removed from menu");
        await loadCmsData();
      } else {
        showToast(data.error || "Failed to delete dish", "error");
      }
    } catch {
      showToast("Error deleting dish", "error");
    } finally {
      setSaving(false);
    }
  };

  // Update Banquet
  const handleSaveBanquet = async (banquet: Banquet) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update-banquet", ...banquet }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Banquet package updated!");
        await loadCmsData();
      } else {
        showToast(data.error || "Failed to update banquet", "error");
      }
    } catch {
      showToast("Error updating banquet", "error");
    } finally {
      setSaving(false);
    }
  };

  // Add Gallery Image
  const handleAddGallery = async () => {
    if (!newGalleryUrl) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add-gallery",
          category: newGalleryCategory,
          title: newGalleryTitle,
          url: newGalleryUrl,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Image added to gallery!");
        setNewGalleryUrl("");
        setNewGalleryTitle("");
        await loadCmsData();
      } else {
        showToast(data.error || "Failed to add image", "error");
      }
    } catch {
      showToast("Error adding image", "error");
    } finally {
      setSaving(false);
    }
  };

  // Delete Gallery Image
  const handleDeleteGallery = async (id: number) => {
    if (!confirm("Remove this image from gallery?")) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete-gallery", id }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Image removed from gallery");
        await loadCmsData();
      } else {
        showToast(data.error || "Failed to remove image", "error");
      }
    } catch {
      showToast("Error deleting image", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-[#c9a961]">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm tracking-widest uppercase font-semibold">Loading Control Centre…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notice && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 text-sm font-medium border backdrop-blur-md transition-all ${
            notice.type === "success"
              ? "bg-[#092218]/95 text-[#e1c781] border-[#c9a961]/50 shadow-[#000]/50"
              : "bg-red-950/95 text-red-200 border-red-500/50 shadow-black/50"
          }`}
        >
          {notice.type === "success" ? (
            <Check className="w-5 h-5 text-[#c9a961]" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-400" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Header Overview Banner */}
      <div className="bg-gradient-to-r from-[#0d2a1f] to-[#123524] border border-[#c9a961]/30 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#c9a961] block mb-1">
            Shopify-Style Hotel Manager
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#f5f1e8]">
            Website Content &amp; Inventory
          </h1>
          <p className="text-xs sm:text-sm text-slate-300/80 mt-1">
            Manage your rooms, rates, availability quantity, dining menus, and packages. Changes go live instantly.
          </p>
        </div>

        <button
          onClick={loadCmsData}
          disabled={loading || saving}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#e1c781] border border-[#c9a961]/30 transition shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${saving ? "animate-spin" : ""}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Visual Navigation Tabs (Shopify style) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-white/10">
        {[
          { id: "rooms", label: "Rooms & Availability", icon: BedDouble, count: rooms.length },
          { id: "restaurant", label: "Restaurant & Menu", icon: UtensilsCrossed, count: dishes.length },
          { id: "banquet", label: "Banquets & Lawns", icon: PartyPopper, count: banquets.length },
          { id: "gallery", label: "Photo Gallery", icon: Camera, count: gallery.length },
          { id: "settings", label: "Hotel Settings", icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as TabType)}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition shrink-0 cursor-pointer ${
                isActive
                  ? "bg-gradient-to-r from-[#c9a961] to-[#b38e4a] text-[#092218] shadow-lg shadow-[#c9a961]/15"
                  : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border border-white/5"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
              {"count" in t && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    isActive ? "bg-[#092218]/30 text-[#092218]" : "bg-black/30 text-[#c9a961]"
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: ROOMS & INVENTORY AVAILABILITY */}
      {/* ========================================================================= */}
      {activeTab === "rooms" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {rooms.map((room) => (
              <div
                key={room.slug}
                className="bg-[#0b2b1f]/90 border border-[#c9a961]/25 rounded-3xl p-6 shadow-xl space-y-4 hover:border-[#c9a961]/50 transition flex flex-col justify-between"
              >
                <div>
                  {/* Image & Quick Info */}
                  <div className="relative h-48 w-full rounded-2xl overflow-hidden mb-4 border border-white/10 bg-black/40">
                    <img
                      src={room.image || "/images/room-classic.jpg"}
                      alt={room.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "/images/room-classic.jpg";
                      }}
                    />
                    <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-bold text-[#e1c781] border border-[#c9a961]/30">
                      ₹{room.rate.toLocaleString("en-IN")} / night
                    </div>
                    <div className="absolute bottom-3 left-3 bg-[#092218]/90 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-semibold text-emerald-300 border border-emerald-500/30">
                      {room.total_rooms} Rooms In Stock
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#c9a961]">
                      {room.eyebrow}
                    </span>
                    <h3 className="text-xl font-bold font-serif text-white mt-0.5">{room.name}</h3>
                    <p className="text-xs text-slate-300/80 mt-1.5 line-clamp-2 leading-relaxed">
                      {room.description}
                    </p>
                  </div>

                  {/* Room Quick Specs */}
                  <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/10 text-center">
                    <div className="bg-white/5 p-2 rounded-xl">
                      <span className="text-[10px] text-slate-400 block">Max Guests</span>
                      <span className="text-xs font-bold text-white">{room.max_guests} Guests</span>
                    </div>
                    <div className="bg-white/5 p-2 rounded-xl">
                      <span className="text-[10px] text-slate-400 block">Bed Layout</span>
                      <span className="text-xs font-bold text-white truncate block">{room.bed}</span>
                    </div>
                    <div className="bg-white/5 p-2 rounded-xl">
                      <span className="text-[10px] text-slate-400 block">Room Size</span>
                      <span className="text-xs font-bold text-white">{room.size}</span>
                    </div>
                  </div>
                </div>

                {/* Edit Button */}
                <div className="pt-4 flex items-center gap-3">
                  <button
                    onClick={() => setEditingRoom({ ...room })}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#c9a961] to-[#b38e4a] hover:from-[#d4af37] hover:to-[#c9a961] text-[#092218] font-bold text-xs uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Edit Room &amp; Pricing</span>
                  </button>
                  <a
                    href={`/rooms/${room.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition"
                    title="Preview on Website"
                  >
                    <Eye className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* EDIT ROOM MODAL */}
          {editingRoom && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
              <div className="bg-[#0b2b1f] border border-[#c9a961]/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#c9a961]">
                      Room Editor
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold font-serif text-white">
                      Edit {editingRoom.name}
                    </h2>
                  </div>
                  <button
                    onClick={() => setEditingRoom(null)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#e1c781] mb-1">
                      Room Title / Name
                    </label>
                    <input
                      type="text"
                      value={editingRoom.name}
                      onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                      className="w-full bg-black/40 border border-slate-700 focus:border-[#c9a961] rounded-xl px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#e1c781] mb-1">
                      Eyebrow / Subtitle
                    </label>
                    <input
                      type="text"
                      value={editingRoom.eyebrow}
                      onChange={(e) => setEditingRoom({ ...editingRoom, eyebrow: e.target.value })}
                      className="w-full bg-black/40 border border-slate-700 focus:border-[#c9a961] rounded-xl px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#e1c781] mb-1">
                      Nightly Rate (₹)
                    </label>
                    <input
                      type="number"
                      value={editingRoom.rate}
                      onChange={(e) => setEditingRoom({ ...editingRoom, rate: Number(e.target.value) })}
                      className="w-full bg-black/40 border border-slate-700 focus:border-[#c9a961] rounded-xl px-3.5 py-2.5 text-xs text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#e1c781] mb-1">
                      Total Room Inventory (Stock)
                    </label>
                    <input
                      type="number"
                      value={editingRoom.total_rooms}
                      onChange={(e) => setEditingRoom({ ...editingRoom, total_rooms: Number(e.target.value) })}
                      className="w-full bg-black/40 border border-slate-700 focus:border-[#c9a961] rounded-xl px-3.5 py-2.5 text-xs text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#e1c781] mb-1">
                      Max Guests
                    </label>
                    <input
                      type="number"
                      value={editingRoom.max_guests}
                      onChange={(e) => setEditingRoom({ ...editingRoom, max_guests: Number(e.target.value) })}
                      className="w-full bg-black/40 border border-slate-700 focus:border-[#c9a961] rounded-xl px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#e1c781] mb-1">
                      Bed Description
                    </label>
                    <input
                      type="text"
                      value={editingRoom.bed}
                      onChange={(e) => setEditingRoom({ ...editingRoom, bed: e.target.value })}
                      className="w-full bg-black/40 border border-slate-700 focus:border-[#c9a961] rounded-xl px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#e1c781] mb-1">
                    Room Description
                  </label>
                  <textarea
                    rows={3}
                    value={editingRoom.description}
                    onChange={(e) => setEditingRoom({ ...editingRoom, description: e.target.value })}
                    className="w-full bg-black/40 border border-slate-700 focus:border-[#c9a961] rounded-xl p-3 text-xs text-white leading-relaxed"
                  />
                </div>

                {/* Featured Main Image with Visual Preview */}
                <div className="space-y-2 p-4 rounded-2xl bg-black/30 border border-white/10">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-[#e1c781]">
                      Main Featured Room Photo
                    </label>
                    <span className="text-[10px] text-slate-400">Card &amp; Header Display</span>
                  </div>
                  <div className="flex gap-4 items-center">
                    <div className="relative w-28 h-20 rounded-xl overflow-hidden border border-[#c9a961]/40 bg-black/60 shrink-0">
                      <img
                        src={editingRoom.image || "/images/room-classic.jpg"}
                        alt={editingRoom.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "/images/room-classic.jpg";
                        }}
                      />
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <input
                        type="text"
                        value={editingRoom.image}
                        onChange={(e) => setEditingRoom({ ...editingRoom, image: e.target.value })}
                        placeholder="/images/room-classic.jpg or URL"
                        className="w-full bg-black/50 border border-slate-700 focus:border-[#c9a961] rounded-xl px-3 py-2 text-xs text-white font-mono"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        <span className="text-[10px] text-slate-400">Quick set:</span>
                        {["/images/room-classic.jpg", "/images/room-deluxe.jpg", "/images/room-family.jpg", "/images/room-suite.jpg"].map((pic) => (
                          <button
                            key={pic}
                            type="button"
                            onClick={() => setEditingRoom({ ...editingRoom, image: pic })}
                            className="text-[10px] bg-white/5 hover:bg-white/10 text-slate-300 px-2 py-0.5 rounded border border-white/10 cursor-pointer"
                          >
                            {pic.split("/").pop()?.replace(".jpg", "")}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Visual Room Gallery - View, Add, and Remove */}
                <div className="space-y-3 p-4 rounded-2xl bg-black/30 border border-white/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-semibold text-[#e1c781]">
                        Room Photo Gallery
                      </label>
                      <p className="text-[11px] text-slate-400">
                        {editingRoom.gallery.length} photos shown to guests on room page
                      </p>
                    </div>
                  </div>

                  {/* Visual Thumbnails Grid with Delete button */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {editingRoom.gallery.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="relative group rounded-xl overflow-hidden border border-white/15 aspect-video bg-black/60 shadow"
                      >
                        <img
                          src={imgUrl}
                          alt={`Room photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = "/images/room-classic.jpg";
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = editingRoom.gallery.filter((_, i) => i !== idx);
                            setEditingRoom({ ...editingRoom, gallery: updated });
                          }}
                          className="absolute top-1 right-1 p-1 rounded-full bg-red-600/90 hover:bg-red-600 text-white shadow-md transition cursor-pointer"
                          title="Remove photo from gallery"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <span className="absolute bottom-1 left-1 bg-black/80 text-[9px] text-slate-300 px-1.5 py-0.5 rounded">
                          #{idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Add Image to Gallery */}
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <span className="text-[11px] font-semibold text-slate-300 block">
                      + Add Photo to Room Gallery
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newRoomPhoto}
                        onChange={(e) => setNewRoomPhoto(e.target.value)}
                        placeholder="Paste image URL (e.g. /images/rooms/nakshatra56.jpeg)"
                        className="flex-1 bg-black/50 border border-slate-700 focus:border-[#c9a961] rounded-xl px-3 py-2 text-xs text-white font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newRoomPhoto.trim()) {
                            setEditingRoom({
                              ...editingRoom,
                              gallery: [...editingRoom.gallery, newRoomPhoto.trim()],
                            });
                            setNewRoomPhoto("");
                          }
                        }}
                        disabled={!newRoomPhoto.trim()}
                        className="px-4 py-2 rounded-xl bg-[#c9a961] hover:bg-[#d4af37] text-[#092218] font-bold text-xs uppercase tracking-wider shrink-0 disabled:opacity-40 cursor-pointer"
                      >
                        Add Photo
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    onClick={() => setEditingRoom(null)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleSaveRoom(editingRoom)}
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#c9a961] to-[#b38e4a] text-[#092218] font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: RESTAURANT & MENU */}
      {/* ========================================================================= */}
      {activeTab === "restaurant" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold font-serif text-white">Digital Food Menu</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage restaurant dishes, prices, and signature recommendations
              </p>
            </div>
            <button
              onClick={() => setShowAddDish(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#c9a961] to-[#b38e4a] text-[#092218] font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Dish</span>
            </button>
          </div>

          <div className="bg-[#0b2b1f]/90 border border-[#c9a961]/25 rounded-3xl p-6 shadow-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#c9a961] uppercase tracking-wider text-[10px]">
                  <th className="pb-3 px-3">Item Name</th>
                  <th className="pb-3 px-3">Category</th>
                  <th className="pb-3 px-3">Type</th>
                  <th className="pb-3 px-3">Price (₹)</th>
                  <th className="pb-3 px-3">Bestseller</th>
                  <th className="pb-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {dishes.map((dish) => (
                  <tr key={dish.id} className="hover:bg-white/5 transition">
                    <td className="py-3 px-3">
                      <span className="font-bold text-white block text-sm">{dish.name}</span>
                      {dish.description && (
                        <span className="text-[11px] text-slate-400 block line-clamp-1">
                          {dish.description}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className="bg-white/5 px-2.5 py-1 rounded-full text-[10px] text-slate-300 border border-white/10">
                        {dish.category}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                          dish.is_veg
                            ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                            : "bg-red-950/60 text-red-300 border border-red-500/30"
                        }`}
                      >
                        {dish.is_veg ? "VEG" : "NON-VEG"}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-white text-sm">
                      ₹{dish.price}
                    </td>
                    <td className="py-3 px-3">
                      {dish.is_bestseller ? (
                        <span className="text-[10px] bg-[#c9a961]/20 text-[#c9a961] px-2 py-0.5 rounded-full font-bold border border-[#c9a961]/40">
                          ★ Chef Pick
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setEditingDish({ ...dish })}
                          className="p-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 transition cursor-pointer"
                          title="Edit Dish"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => dish.id && handleDeleteDish(dish.id)}
                          className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-500/30 transition cursor-pointer"
                          title="Delete Dish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* EDIT DISH MODAL */}
          {editingDish && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <div className="bg-[#0b2b1f] border border-[#c9a961]/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#c9a961]">
                      Menu Editor
                    </span>
                    <h3 className="text-xl font-bold font-serif text-white">Edit Dish: {editingDish.name}</h3>
                  </div>
                  <button onClick={() => setEditingDish(null)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#e1c781] mb-1">Dish Name</label>
                    <input
                      type="text"
                      value={editingDish.name}
                      onChange={(e) => setEditingDish({ ...editingDish, name: e.target.value })}
                      className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#e1c781] mb-1">Category</label>
                      <input
                        type="text"
                        value={editingDish.category}
                        onChange={(e) => setEditingDish({ ...editingDish, category: e.target.value })}
                        className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#e1c781] mb-1">Price (₹)</label>
                      <input
                        type="number"
                        value={editingDish.price}
                        onChange={(e) => setEditingDish({ ...editingDish, price: Number(e.target.value) })}
                        className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#e1c781] mb-1">Description &amp; Inclusions</label>
                    <textarea
                      rows={2}
                      value={editingDish.description}
                      onChange={(e) => setEditingDish({ ...editingDish, description: e.target.value })}
                      className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>

                  <div className="flex items-center gap-6 pt-2">
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingDish.is_veg}
                        onChange={(e) => setEditingDish({ ...editingDish, is_veg: e.target.checked })}
                        className="accent-[#c9a961]"
                      />
                      <span>Pure Vegetarian</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingDish.is_bestseller}
                        onChange={(e) => setEditingDish({ ...editingDish, is_bestseller: e.target.checked })}
                        className="accent-[#c9a961]"
                      />
                      <span>Chef&apos;s Bestseller ★</span>
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    onClick={() => setEditingDish(null)}
                    className="px-4 py-2 rounded-xl bg-white/5 text-xs text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleSaveDish(editingDish)}
                    disabled={!editingDish.name || saving}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#c9a961] to-[#b38e4a] text-[#092218] font-bold text-xs uppercase cursor-pointer shadow-lg"
                  >
                    {saving ? "Saving…" : "Save Changes"}
                  </button>
                </div>
              </div>
            </div>
          )}
          {showAddDish && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <div className="bg-[#0b2b1f] border border-[#c9a961]/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-xl font-bold font-serif text-white">Add New Dish</h3>
                  <button onClick={() => setShowAddDish(false)} className="text-slate-400 hover:text-white">✕</button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#e1c781] mb-1">Dish Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Malai Kofta Special"
                      value={newDish.name}
                      onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
                      className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#e1c781] mb-1">Category</label>
                      <select
                        value={newDish.category}
                        onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}
                        className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
                      >
                        <option value="Paneer Specials">Paneer Specials</option>
                        <option value="Biryani & Rice">Biryani &amp; Rice</option>
                        <option value="Tandoori & Starters">Tandoori &amp; Starters</option>
                        <option value="Main Course">Main Course</option>
                        <option value="Breads & Curries">Breads &amp; Curries</option>
                        <option value="Desserts & Beverages">Desserts &amp; Beverages</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#e1c781] mb-1">Price (₹)</label>
                      <input
                        type="number"
                        value={newDish.price}
                        onChange={(e) => setNewDish({ ...newDish, price: Number(e.target.value) })}
                        className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#e1c781] mb-1">Short Description</label>
                    <input
                      type="text"
                      placeholder="Rich cashew and tomato gravy with cottage cheese"
                      value={newDish.description}
                      onChange={(e) => setNewDish({ ...newDish, description: e.target.value })}
                      className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>

                  <div className="flex items-center gap-6 pt-2">
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newDish.is_veg}
                        onChange={(e) => setNewDish({ ...newDish, is_veg: e.target.checked })}
                        className="accent-[#c9a961]"
                      />
                      <span>Pure Vegetarian</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newDish.is_bestseller}
                        onChange={(e) => setNewDish({ ...newDish, is_bestseller: e.target.checked })}
                        className="accent-[#c9a961]"
                      />
                      <span>Chef&apos;s Bestseller ★</span>
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    onClick={() => setShowAddDish(false)}
                    className="px-4 py-2 rounded-xl bg-white/5 text-xs text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleSaveDish(newDish)}
                    disabled={!newDish.name || saving}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#c9a961] to-[#b38e4a] text-[#092218] font-bold text-xs uppercase cursor-pointer"
                  >
                    {saving ? "Saving…" : "Save to Menu"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: BANQUETS & WEDDINGS */}
      {/* ========================================================================= */}
      {activeTab === "banquet" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {banquets.map((b) => (
              <div
                key={b.slug}
                className="bg-[#0b2b1f]/90 border border-[#c9a961]/25 rounded-3xl p-6 sm:p-8 shadow-xl space-y-4"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#c9a961]">
                    Event Venue
                  </span>
                  <input
                    type="text"
                    value={b.title}
                    onChange={(e) => {
                      const updated = banquets.map((item) => item.id === b.id ? { ...item, title: e.target.value } : item);
                      setBanquets(updated);
                    }}
                    className="w-full font-serif font-bold text-xl text-white bg-transparent border-b border-white/10 focus:border-[#c9a961] focus:outline-hidden mt-1 pb-1"
                  />
                  <input
                    type="text"
                    value={b.subtitle}
                    onChange={(e) => {
                      const updated = banquets.map((item) => item.id === b.id ? { ...item, subtitle: e.target.value } : item);
                      setBanquets(updated);
                    }}
                    className="w-full text-xs text-slate-300/80 bg-transparent border-b border-white/5 focus:border-[#c9a961] focus:outline-hidden mt-1"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#e1c781] mb-1">
                      Guest Capacity
                    </label>
                    <input
                      type="text"
                      value={b.capacity}
                      onChange={(e) => {
                        const updated = banquets.map((item) => item.id === b.id ? { ...item, capacity: e.target.value } : item);
                        setBanquets(updated);
                      }}
                      className="w-full bg-black/40 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#e1c781] mb-1">
                      Hall Rental Price
                    </label>
                    <input
                      type="text"
                      value={b.rental_price}
                      onChange={(e) => {
                        const updated = banquets.map((item) => item.id === b.id ? { ...item, rental_price: e.target.value } : item);
                        setBanquets(updated);
                      }}
                      className="w-full bg-black/40 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#e1c781] mb-1">
                      Veg Catering (Per Plate)
                    </label>
                    <input
                      type="text"
                      value={b.veg_plate_price}
                      onChange={(e) => {
                        const updated = banquets.map((item) => item.id === b.id ? { ...item, veg_plate_price: e.target.value } : item);
                        setBanquets(updated);
                      }}
                      className="w-full bg-black/40 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#e1c781] mb-1">
                      Non-Veg Catering (Per Plate)
                    </label>
                    <input
                      type="text"
                      value={b.nonveg_plate_price}
                      onChange={(e) => {
                        const updated = banquets.map((item) => item.id === b.id ? { ...item, nonveg_plate_price: e.target.value } : item);
                        setBanquets(updated);
                      }}
                      className="w-full bg-black/40 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#e1c781] mb-1">
                    Package Inclusions (One per line)
                  </label>
                  <textarea
                    rows={4}
                    value={b.inclusions.join("\n")}
                    onChange={(e) => {
                      const lines = e.target.value.split("\n");
                      const updated = banquets.map((item) => item.id === b.id ? { ...item, inclusions: lines } : item);
                      setBanquets(updated);
                    }}
                    className="w-full bg-black/40 border border-slate-700 rounded-xl p-3 text-xs text-white leading-relaxed"
                  />
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => handleSaveBanquet(b)}
                    disabled={saving}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#c9a961] to-[#b38e4a] text-[#092218] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>Save {b.title}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: PHOTO GALLERY */}
      {/* ========================================================================= */}
      {activeTab === "gallery" && (
        <div className="space-y-6">
          {/* Add Image Box with Live Preview */}
          <div className="bg-[#0b2b1f]/90 border border-[#c9a961]/25 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-lg text-white">Add Photo to Gallery</h3>
                <p className="text-xs text-slate-400">Photos added here are instantly visible across hotel galleries</p>
              </div>
              <span className="text-xs bg-[#c9a961]/20 text-[#c9a961] px-3 py-1 rounded-full font-bold border border-[#c9a961]/30">
                {gallery.length} Photos in Gallery
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-[#e1c781] mb-1">Category</label>
                <select
                  value={newGalleryCategory}
                  onChange={(e) => setNewGalleryCategory(e.target.value)}
                  className="w-full bg-black/40 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="resort">Resort &amp; Lawns</option>
                  <option value="rooms">Rooms &amp; Suites</option>
                  <option value="banquet">Banquet &amp; Weddings</option>
                  <option value="dining">Restaurant &amp; Dining</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-[#e1c781] mb-1">Caption / Title</label>
                <input
                  type="text"
                  placeholder="e.g. Ground Floor Swimming Pool"
                  value={newGalleryTitle}
                  onChange={(e) => setNewGalleryTitle(e.target.value)}
                  className="w-full bg-black/40 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-[#e1c781] mb-1">Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="/images/... or https://..."
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    className="w-full bg-black/40 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                  />
                  <button
                    onClick={handleAddGallery}
                    disabled={!newGalleryUrl || saving}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#c9a961] to-[#b38e4a] text-[#092218] font-bold text-xs shrink-0 cursor-pointer disabled:opacity-40"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Live Add Preview */}
            {newGalleryUrl && (
              <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                <div className="w-16 h-12 rounded-lg overflow-hidden border border-[#c9a961]/40 bg-black/50 shrink-0">
                  <img
                    src={newGalleryUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/images/main-front-facade.webp";
                    }}
                  />
                </div>
                <div className="text-xs text-slate-300">
                  <span className="text-[#c9a961] font-semibold">Live Preview:</span> {newGalleryTitle || "Untitled Photo"} ({newGalleryCategory})
                </div>
              </div>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: `All Photos (${gallery.length})` },
              { id: "rooms", label: `Rooms (${gallery.filter((g) => (g.category || "").toLowerCase().includes("room")).length})` },
              { id: "resort", label: `Resort & Pools (${gallery.filter((g) => (g.category || "").toLowerCase().includes("resort") || (g.category || "").toLowerCase().includes("pool")).length})` },
              { id: "banquet", label: `Banquets (${gallery.filter((g) => (g.category || "").toLowerCase().includes("banquet")).length})` },
              { id: "dining", label: `Dining (${gallery.filter((g) => (g.category || "").toLowerCase().includes("dining")).length})` },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setGalleryFilter(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  galleryFilter === cat.id
                    ? "bg-[#c9a961] text-[#092218] shadow-md shadow-[#c9a961]/20"
                    : "bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Photos Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {gallery
              .filter((img) => {
                if (galleryFilter === "all") return true;
                const cat = (img.category || "").toLowerCase();
                if (galleryFilter === "resort") return cat.includes("resort") || cat.includes("pool");
                return cat.includes(galleryFilter);
              })
              .map((img) => (
                <div
                  key={img.id}
                  className="relative group rounded-2xl overflow-hidden border border-white/10 aspect-video bg-black/40 shadow-md"
                >
                  <img
                    src={img.url}
                    alt={img.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    onError={(e) => {
                      e.currentTarget.src = "/images/main-front-facade.webp";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition flex flex-col justify-between p-2.5">
                    <span className="text-[9px] bg-[#c9a961] text-[#092218] font-bold px-2 py-0.5 rounded-full w-max uppercase tracking-wider">
                      {img.category}
                    </span>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs text-white truncate max-w-[100px] font-medium" title={img.title}>
                        {img.title}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPreviewImage(img.url)}
                          className="p-1 rounded-lg bg-black/60 hover:bg-black/90 text-white cursor-pointer"
                          title="View Fullscreen"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGallery(img.id)}
                          className="p-1 rounded-lg bg-red-600/90 hover:bg-red-600 text-white cursor-pointer"
                          title="Delete photo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>

          {/* Full Screen Image Preview Modal */}
          {previewImage && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md cursor-pointer"
              onClick={() => setPreviewImage(null)}
            >
              <div className="relative max-w-4xl max-h-[85vh] rounded-2xl overflow-hidden border border-[#c9a961]/40 shadow-2xl bg-black">
                <img src={previewImage} alt="Enlarged preview" className="w-full h-full object-contain" />
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-black/70 hover:bg-black text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: HOTEL SETTINGS & ANNOUNCEMENT */}
      {/* ========================================================================= */}
      {activeTab === "settings" && (
        <div className="bg-[#0b2b1f]/90 border border-[#c9a961]/25 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 max-w-3xl">
          <div>
            <h2 className="text-xl font-bold font-serif text-white">General Hotel Settings</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Control primary contact details, timings, and top banner announcements
            </p>
          </div>

          {/* Top Announcement Bar */}
          <div className="p-4 rounded-2xl bg-white/5 border border-[#c9a961]/20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#e1c781] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#c9a961]" />
                Top Announcement Bar
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.announcement_active}
                  onChange={(e) => setSettings({ ...settings, announcement_active: e.target.checked })}
                  className="accent-[#c9a961]"
                />
                <span>Show on Website</span>
              </label>
            </div>
            <input
              type="text"
              value={settings.announcement}
              onChange={(e) => setSettings({ ...settings, announcement: e.target.value })}
              placeholder="e.g. Special wedding discount: 15% off for winter bookings on WhatsApp"
              className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#e1c781] mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> Phone Number (Direct Calls)
              </label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#e1c781] mb-1 flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Number (No + sign)
              </label>
              <input
                type="text"
                value={settings.whatsapp}
                onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#e1c781] mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Standard Check-In Time
              </label>
              <input
                type="text"
                value={settings.checkin_time}
                onChange={(e) => setSettings({ ...settings, checkin_time: e.target.value })}
                className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#e1c781] mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Standard Check-Out Time
              </label>
              <input
                type="text"
                value={settings.checkout_time}
                onChange={(e) => setSettings({ ...settings, checkout_time: e.target.value })}
                className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#e1c781] mb-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> Hotel Email Address
            </label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#e1c781] mb-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Physical Property Address
            </label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="w-full bg-black/40 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <button
              onClick={handleSaveSettings}
              disabled={saving}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#c9a961] to-[#b38e4a] text-[#092218] font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Settings</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
