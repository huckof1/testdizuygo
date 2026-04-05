import { useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Phone, MessageCircle, ChevronLeft, ChevronRight, X, Shield, AlertTriangle } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { formatPrice, formatPublishedAt } from "@/lib/i18n";
import type { Listing, SourceVariant } from "@/lib/types";

function listingImageUrl(item: Listing): string {
  if (item.image_url) return item.image_url;
  if (Array.isArray(item.media) && item.media.length && item.media[0]?.media_url) {
    return item.media[0].media_url;
  }
  return "";
}

function listingMediaUrls(item: Listing): string[] {
  const urls: string[] = [];
  if (item?.image_url) urls.push(item.image_url);
  if (Array.isArray(item?.media)) {
    item.media.forEach((m) => {
      if (m?.media_url) urls.push(m.media_url);
    });
  }
  return Array.from(new Set(urls.filter(Boolean)));
}

function itemSourceVariants(item: Listing): SourceVariant[] {
  if (Array.isArray(item?.source_variants) && item.source_variants.length) {
    return item.source_variants.filter((v) => v?.source && v?.source_url);
  }
  if (item?.source && item?.source_url) {
    return [{ source: item.source, source_url: item.source_url }];
  }
  return [];
}

interface Props {
  item: Listing;
  isAlert?: boolean;
  index: number;
}

export default function ListingCard({ item, isAlert, index }: Props) {
  const { t, lang, profile } = useApp();
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const mediaUrls = listingMediaUrls(item);
  const thumbUrl = listingImageUrl(item);
  const isOwner = isAlert || item.owner_candidate;
  const isPaid = profile?.access_mode === "subscription";
  const variants = itemSourceVariants(item);
  const title = item.title || item.listing_title || t("listingUntitled");
  const published = formatPublishedAt(item.published_at, lang);

  const openGallery = (startIndex = 0) => {
    if (mediaUrls.length === 0) return;
    setGalleryIndex(startIndex);
    setGalleryOpen(true);
  };

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.3) }}
        className="glass-panel overflow-hidden"
      >
        {/* Image */}
        {thumbUrl && (
          <div
            className="relative aspect-[16/10] overflow-hidden cursor-pointer"
            onClick={() => openGallery(0)}
          >
            <img
              src={thumbUrl}
              alt={title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.06_0.02_250/80%)] to-transparent" />

            {/* Price pill */}
            {item.price_kzt != null && (
              <span className="price-pill absolute bottom-3 left-3">
                {formatPrice(item.price_kzt)}
              </span>
            )}

            {/* Photo count */}
            {mediaUrls.length > 1 && (
              <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[oklch(0_0_0/50%)] text-xs text-white font-mono backdrop-blur-sm">
                {t("photosCount", { count: String(mediaUrls.length) })}
              </span>
            )}

            {/* Owner / Review badge */}
            <span
              className={`absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md ${
                isOwner
                  ? "bg-[oklch(0.78_0.14_160/20%)] text-[oklch(0.85_0.14_160)] border border-[oklch(0.78_0.14_160/30%)]"
                  : "bg-[oklch(0.82_0.16_75/20%)] text-[oklch(0.88_0.14_75)] border border-[oklch(0.82_0.16_75/30%)]"
              }`}
            >
              {isOwner ? <Shield className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
              {isOwner ? t("ownerStatus") : t("brokerStatus")}
            </span>

            {/* Alert tag */}
            {isAlert && (
              <span className="absolute top-3 right-3 px-2.5 py-1.5 rounded-full bg-[oklch(0.72_0.18_25/20%)] text-[oklch(0.85_0.18_25)] text-xs font-semibold border border-[oklch(0.72_0.18_25/30%)] backdrop-blur-md">
                {t("alertTag")}
              </span>
            )}
          </div>
        )}

        {/* Body */}
        <div className="relative z-10 p-4 grid gap-3">
          <div>
            <h3 className="font-bold text-[15px] leading-snug line-clamp-2">{title}</h3>
            {item.city && (
              <p className="mt-1 text-xs text-[oklch(0.6_0.02_250)]">
                {item.city}
                {item.district ? ` · ${item.district}` : ""}
                {item.rooms != null ? ` · ${item.rooms} ${t("roomsField").toLowerCase()}` : ""}
              </p>
            )}
          </div>

          {/* Description */}
          {item.description && (
            <p className="text-sm text-[oklch(0.7_0.02_250)] line-clamp-3 leading-relaxed">
              {item.description}
            </p>
          )}

          {/* Contact */}
          <div className="flex flex-wrap gap-2">
            {isPaid && item.contact_phone ? (
              <a
                href={`tel:${item.contact_phone}`}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[oklch(0.78_0.14_160/12%)] text-[oklch(0.85_0.14_160)] text-sm font-medium border border-[oklch(0.78_0.14_160/20%)] hover:bg-[oklch(0.78_0.14_160/20%)] transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                {item.contact_phone_preview || item.contact_phone}
              </a>
            ) : (
              <span className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[oklch(1_0_0/4%)] text-[oklch(0.5_0.02_250)] text-xs border border-[oklch(1_0_0/7%)]">
                <Phone className="w-3.5 h-3.5" />
                {t(isPaid ? "phoneUnavailable" : "phoneHidden")}
              </span>
            )}
            {isPaid && item.whatsapp_url && (
              <a
                href={item.whatsapp_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[oklch(0.78_0.14_160/12%)] text-[oklch(0.85_0.14_160)] text-sm font-medium border border-[oklch(0.78_0.14_160/20%)] hover:bg-[oklch(0.78_0.14_160/20%)] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            )}
          </div>

          {/* Source links + published */}
          <div className="flex items-center justify-between pt-2 border-t border-[oklch(1_0_0/6%)]">
            <div className="flex flex-wrap gap-1.5">
              {variants.map((v) => (
                <a
                  key={v.source_url}
                  href={v.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[oklch(1_0_0/4%)] text-xs text-[oklch(0.6_0.02_250)] hover:text-[oklch(0.82_0.16_75)] transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  {v.source.toUpperCase()}
                </a>
              ))}
            </div>
            {published && (
              <span className="text-xs font-mono text-[oklch(0.5_0.02_250)]">{published}</span>
            )}
          </div>
        </div>
      </motion.article>

      {/* Gallery modal */}
      {galleryOpen && mediaUrls.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[oklch(0_0_0/85%)] backdrop-blur-xl"
          onClick={() => setGalleryOpen(false)}
        >
          <button
            className="absolute top-4 right-4 z-50 p-2 rounded-full bg-[oklch(1_0_0/10%)]"
            onClick={() => setGalleryOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={mediaUrls[galleryIndex]}
            alt={title}
            className="max-w-[90vw] max-h-[80vh] object-contain rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          {mediaUrls.length > 1 && (
            <>
              <button
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[oklch(1_0_0/10%)] hover:bg-[oklch(1_0_0/20%)] transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setGalleryIndex((i) => (i - 1 + mediaUrls.length) % mediaUrls.length);
                }}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[oklch(1_0_0/10%)] hover:bg-[oklch(1_0_0/20%)] transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setGalleryIndex((i) => (i + 1) % mediaUrls.length);
                }}
              >
                <ChevronRight className="w-6 h-6" />
              </button>
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[oklch(0_0_0/50%)] text-sm font-mono backdrop-blur-sm">
                {galleryIndex + 1} / {mediaUrls.length}
              </div>
            </>
          )}
        </motion.div>
      )}
    </>
  );
}
