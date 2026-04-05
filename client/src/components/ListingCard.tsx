import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Phone, MessageCircle, ChevronLeft, ChevronRight, X, Shield, AlertTriangle } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { formatPrice, formatPublishedAt } from "@/lib/i18n";
import type { Listing, SourceVariant } from "@/lib/types";

function listingImageUrl(item: Listing): string {
  if (item.image_url) return item.image_url;
  if (Array.isArray(item.media) && item.media.length && item.media[0]?.media_url) return item.media[0].media_url;
  return "";
}

function listingMediaUrls(item: Listing): string[] {
  const urls: string[] = [];
  if (item?.image_url) urls.push(item.image_url);
  if (Array.isArray(item?.media)) item.media.forEach((m) => { if (m?.media_url) urls.push(m.media_url); });
  return Array.from(new Set(urls.filter(Boolean)));
}

function itemSourceVariants(item: Listing): SourceVariant[] {
  if (Array.isArray(item?.source_variants) && item.source_variants.length) return item.source_variants.filter((v) => v?.source && v?.source_url);
  if (item?.source && item?.source_url) return [{ source: item.source, source_url: item.source_url }];
  return [];
}

const spring = { type: "spring" as const, stiffness: 300, damping: 30 };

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

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...spring, delay: Math.min(index * 0.06, 0.4) }}
        whileHover={{ y: -2 }}
        className="glass-panel overflow-hidden"
      >
        {/* Image */}
        {thumbUrl && (
          <motion.div
            className="relative aspect-[16/10] overflow-hidden cursor-pointer group"
            onClick={() => { if (mediaUrls.length) { setGalleryIndex(0); setGalleryOpen(true); } }}
          >
            <img
              src={thumbUrl}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.04_0.02_260/85%)] via-transparent to-transparent" />

            {/* Price */}
            {item.price_kzt != null && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="price-pill absolute bottom-3 left-3"
              >
                {formatPrice(item.price_kzt)}
              </motion.span>
            )}

            {/* Photo count */}
            {mediaUrls.length > 1 && (
              <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[oklch(0_0_0/50%)] text-xs text-white font-mono backdrop-blur-md border border-[oklch(1_0_0/10%)]">
                {t("photosCount", { count: String(mediaUrls.length) })}
              </span>
            )}

            {/* Owner / Review badge */}
            <span
              className={`absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-xl border ${
                isOwner
                  ? "bg-[oklch(0.78_0.14_160/15%)] text-[oklch(0.85_0.14_160)] border-[oklch(0.78_0.14_160/25%)]"
                  : "bg-[oklch(0.82_0.16_75/15%)] text-[oklch(0.88_0.14_75)] border-[oklch(0.82_0.16_75/25%)]"
              }`}
            >
              {isOwner ? <Shield className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
              {isOwner ? t("ownerStatus") : t("brokerStatus")}
            </span>
          </motion.div>
        )}

        {/* Body */}
        <div className="relative z-10 p-5 flex flex-col gap-3">
          <div>
            <h3 className="font-bold text-[15px] leading-snug line-clamp-2">{title}</h3>
            {item.city && (
              <p className="mt-1 text-xs text-[oklch(0.55_0.015_260)]">
                {item.city}{item.district ? ` · ${item.district}` : ""}{item.rooms != null ? ` · ${item.rooms} комн.` : ""}
              </p>
            )}
          </div>

          {item.description && (
            <p className="text-sm text-[oklch(0.6_0.015_260)] line-clamp-3 leading-relaxed">{item.description}</p>
          )}

          {/* Contact */}
          <div className="flex flex-wrap gap-2">
            {isPaid && item.contact_phone ? (
              <motion.a
                whileTap={{ scale: 0.95 }}
                href={`tel:${item.contact_phone}`}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[oklch(0.78_0.14_160/10%)] text-[oklch(0.82_0.14_160)] text-sm font-semibold border border-[oklch(0.78_0.14_160/18%)] backdrop-blur-md transition-colors hover:bg-[oklch(0.78_0.14_160/18%)]"
              >
                <Phone className="w-3.5 h-3.5" />
                {item.contact_phone_preview || item.contact_phone}
              </motion.a>
            ) : (
              <span className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[oklch(1_0_0/3%)] text-[oklch(0.4_0.01_260)] text-xs border border-[oklch(1_0_0/6%)]">
                <Phone className="w-3.5 h-3.5" />
                {t(isPaid ? "phoneUnavailable" : "phoneHidden")}
              </span>
            )}
            {isPaid && item.whatsapp_url && (
              <motion.a
                whileTap={{ scale: 0.95 }}
                href={item.whatsapp_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[oklch(0.78_0.14_160/10%)] text-[oklch(0.82_0.14_160)] text-sm font-semibold border border-[oklch(0.78_0.14_160/18%)] backdrop-blur-md"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </motion.a>
            )}
          </div>

          {/* Sources + date */}
          <div className="flex items-center justify-between pt-3 border-t border-[oklch(1_0_0/6%)]">
            <div className="flex flex-wrap gap-1.5">
              {variants.map((v) => (
                <a
                  key={v.source_url}
                  href={v.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[oklch(1_0_0/3%)] text-xs text-[oklch(0.5_0.015_260)] hover:text-[oklch(0.82_0.16_75)] transition-colors border border-[oklch(1_0_0/5%)]"
                >
                  <ExternalLink className="w-3 h-3" />
                  {v.source.toUpperCase()}
                </a>
              ))}
            </div>
            {published && (
              <span className="text-xs font-mono text-[oklch(0.4_0.01_260)]">{published}</span>
            )}
          </div>
        </div>
      </motion.article>

      {/* Gallery modal */}
      <AnimatePresence>
        {galleryOpen && mediaUrls.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            onClick={() => setGalleryOpen(false)}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-[oklch(0.03_0.01_260/92%)] backdrop-blur-2xl" />

            <button
              className="absolute top-5 right-5 z-50 p-2.5 rounded-full bg-[oklch(1_0_0/8%)] border border-[oklch(1_0_0/12%)] backdrop-blur-xl"
              onClick={() => setGalleryOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>

            <motion.img
              key={galleryIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={spring}
              src={mediaUrls[galleryIndex]}
              alt={title}
              className="relative z-10 max-w-[90vw] max-h-[80vh] object-contain rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            />

            {mediaUrls.length > 1 && (
              <>
                <button
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-[oklch(1_0_0/8%)] border border-[oklch(1_0_0/12%)] backdrop-blur-xl hover:bg-[oklch(1_0_0/15%)] transition-colors"
                  onClick={(e) => { e.stopPropagation(); setGalleryIndex((i) => (i - 1 + mediaUrls.length) % mediaUrls.length); }}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-[oklch(1_0_0/8%)] border border-[oklch(1_0_0/12%)] backdrop-blur-xl hover:bg-[oklch(1_0_0/15%)] transition-colors"
                  onClick={(e) => { e.stopPropagation(); setGalleryIndex((i) => (i + 1) % mediaUrls.length); }}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full bg-[oklch(0_0_0/40%)] text-sm font-mono backdrop-blur-xl border border-[oklch(1_0_0/10%)]">
                  {galleryIndex + 1} / {mediaUrls.length}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
