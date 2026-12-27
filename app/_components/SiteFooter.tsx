import type { ReactNode } from "react";
import {
  IconClock,
  IconExternalLink,
  IconFacebook,
  IconInstagram,
  IconMail,
  IconMapPin,
  IconTikTok,
  IconWhatsApp,
  IconYouTube,
} from "@/components/icons";
import type { SiteSettings } from "@/lib/siteSettings";
import styles from "./site-footer.module.css";

type Props = {
  siteSettings: SiteSettings;
  /** "" on the landing page (same-page anchors), "/" on other pages. */
  basePath?: string;
};

export default function SiteFooter({ siteSettings, basePath = "" }: Props) {
  const adminWhatsapp = siteSettings.whatsapp || "6287892603030";
  const adminEmail = siteSettings.email || "";
  const waDigits = adminWhatsapp.replace(/[^0-9]/g, "");
  const waHref = `https://api.whatsapp.com/send?phone=${waDigits}`;
  const formattedWaDisplay = waDigits.startsWith("62")
    ? `+${waDigits.slice(0, 2)} ${waDigits.slice(2, 5)}-${waDigits.slice(5, 9)}-${waDigits.slice(9)}`
    : adminWhatsapp;

  const extractSocialHandle = (url: string, fallback: string) => {
    try {
      const parsed = new URL(url);
      const seg = parsed.pathname.split("/").filter(Boolean)[0];
      if (!seg) return fallback;
      return seg.startsWith("@") ? seg : `@${seg}`;
    } catch {
      return fallback;
    }
  };

  const socialItems = [
    siteSettings.instagram_url
      ? {
          id: "instagram",
          label: "Instagram",
          handle: extractSocialHandle(siteSettings.instagram_url, "Instagram"),
          href: siteSettings.instagram_url,
          icon: <IconInstagram size={17} />,
        }
      : null,
    siteSettings.tiktok_url
      ? {
          id: "tiktok",
          label: "TikTok",
          handle: extractSocialHandle(siteSettings.tiktok_url, "TikTok"),
          href: siteSettings.tiktok_url,
          icon: <IconTikTok size={16} />,
        }
      : null,
    siteSettings.facebook_url
      ? {
          id: "facebook",
          label: "Facebook",
          handle: extractSocialHandle(siteSettings.facebook_url, "Facebook"),
          href: siteSettings.facebook_url,
          icon: <IconFacebook size={15} />,
        }
      : null,
    siteSettings.youtube_url
      ? {
          id: "youtube",
          label: "YouTube",
          handle: extractSocialHandle(siteSettings.youtube_url, "YouTube"),
          href: siteSettings.youtube_url,
          icon: <IconYouTube size={17} />,
        }
      : null,
  ].filter(Boolean) as Array<{
    id: string;
    label: string;
    handle: string;
    href: string;
    icon: ReactNode;
  }>;

  const anchor = (id: string) => (basePath ? `${basePath}#${id}` : `#${id}`);

  return (
    <footer id="bantuan" className={styles.footer}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/flora-bl.png" alt="" aria-hidden="true" className={styles.footerFloraBL} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/flora-tr.png" alt="" aria-hidden="true" className={styles.footerFloraTR} />
      <div className={styles.footerMain}>
        <div className={styles.footerBrandCol}>
          <div className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">
              I
            </span>
            <span className={styles.brandName}>InovaInvite</span>
          </div>
          <p className={styles.footerTagline}>
            Platform undangan digital yang tenang, rapi, dan mudah dibagikan untuk setiap momen
            yang berarti.
          </p>

          {/* IKON KONTAK & SOSIAL MEDIA CEPAT */}
          <div className={styles.footerSocialRow} aria-label="Kontak dan sosial media InovaInvite">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp InovaInvite"
              title={`WhatsApp ${formattedWaDisplay}`}
              className={`${styles.socialIconBtn} ${styles.socialIconWa}`}
            >
              <IconWhatsApp size={17} />
            </a>

            {adminEmail ? (
              <a
                href={`mailto:${adminEmail}`}
                aria-label="Email InovaInvite"
                title={adminEmail}
                className={styles.socialIconBtn}
              >
                <IconMail size={16} />
              </a>
            ) : null}

            {socialItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${item.label} InovaInvite`}
                title={`${item.label} ${item.handle}`}
                className={styles.socialIconBtn}
              >
                {item.icon}
              </a>
            ))}
          </div>
        </div>

        <div className={styles.footerCol}>
          <span className={styles.footerColHeading}>Jelajah</span>
          <a href={anchor("kategori")} className={styles.footerLink}>
            Kategori
          </a>
          <a href={anchor("katalog")} className={styles.footerLink}>
            Katalog Tema
          </a>
          <a href={anchor("fitur")} className={styles.footerLink}>
            Fitur
          </a>
          <a href={anchor("cara")} className={styles.footerLink}>
            Cara Pesan
          </a>
          <a href={anchor("bantuan")} className={styles.footerLink}>
            Bantuan
          </a>
        </div>

        <div className={styles.footerHelpCol}>
          <span className={styles.footerColHeading}>Bantuan &amp; Kontak</span>

          <div className={styles.helpCardList}>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.helpContactCard}
            >
              <span className={`${styles.helpIconBadge} ${styles.helpIconWa}`}>
                <IconWhatsApp size={17} />
              </span>
              <span className={styles.helpCardText}>
                <strong className={styles.helpCardTitle}>WhatsApp Admin</strong>
                <span className={styles.helpCardSub}>{formattedWaDisplay}</span>
              </span>
              <IconExternalLink size={13} className={styles.helpCardArrow} />
            </a>

            {adminEmail ? (
              <a href={`mailto:${adminEmail}`} className={styles.helpContactCard}>
                <span className={`${styles.helpIconBadge} ${styles.helpIconMail}`}>
                  <IconMail size={16} />
                </span>
                <span className={styles.helpCardText}>
                  <strong className={styles.helpCardTitle}>Email Bantuan</strong>
                  <span className={styles.helpCardSub}>{adminEmail}</span>
                </span>
                <IconExternalLink size={13} className={styles.helpCardArrow} />
              </a>
            ) : null}
          </div>

          {socialItems.length > 0 ? (
            <div className={styles.helpSocialPills}>
              {socialItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.helpSocialPill}
                  title={`${item.label} ${item.handle}`}
                >
                  <span className={styles.helpSocialPillIcon}>{item.icon}</span>
                  <span className={styles.helpSocialPillLabel}>{item.label}</span>
                </a>
              ))}
            </div>
          ) : null}

          {siteSettings.jam_layanan || siteSettings.lokasi ? (
            <div className={styles.helpMetaList}>
              {siteSettings.jam_layanan ? (
                <span className={styles.helpMetaItem}>
                  <IconClock size={13} />
                  <span>{siteSettings.jam_layanan}</span>
                </span>
              ) : null}
              {siteSettings.lokasi ? (
                <span className={styles.helpMetaItem}>
                  <IconMapPin size={13} />
                  <span>{siteSettings.lokasi}</span>
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className={styles.footerBottom}>
        <span>InovaInvite</span>
        <span>{siteSettings.lokasi || "Indramayu — Indonesia"}</span>
      </div>
    </footer>
  );
}
