import React from "react";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFacebookF,
  faInstagram,
  faTiktok,
  faWhatsapp,
  faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import {
  faAnglesLeft,
  faArrowDown,
  faArrowUp,
  faArrowUpRightFromSquare,
  faArrowsRotate,
  faBars,
  faBell,
  faBoxArchive,
  faCalendarDays,
  faChartLine,
  faCheck,
  faChevronDown,
  faCircleCheck,
  faCircleExclamation,
  faCircleXmark,
  faClock,
  faCommentDots,
  faCopy,
  faDownload,
  faEnvelope,
  faEnvelopeOpenText,
  faEye,
  faEyeSlash,
  faFloppyDisk,
  faGear,
  faGift,
  faIdCard,
  faImage,
  faImages,
  faKey,
  faLink,
  faLocationDot,
  faLock,
  faMagnifyingGlass,
  faMusic,
  faPalette,
  faPenToSquare,
  faPeopleGroup,
  faPlay,
  faPlus,
  faPrint,
  faReceipt,
  faRightFromBracket,
  faShieldHalved,
  faTrash,
  faUpload,
  faUserLock,
  faUserPlus,
  faUsers,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";

type IconProps = {
  size?: number;
  className?: string;
};

function FaIcon({
  icon,
  size = 14,
  className,
}: {
  icon: IconDefinition;
  size?: number;
  className?: string;
}) {
  return (
    <FontAwesomeIcon
      icon={icon}
      fixedWidth
      aria-hidden="true"
      className={className}
      style={{ width: size, height: size, fontSize: size, flexShrink: 0 }}
    />
  );
}

export function IconSave({ size = 15, className }: IconProps) {
  return <FaIcon icon={faFloppyDisk} size={size} className={className} />;
}

export function IconKey({ size = 14, className }: IconProps) {
  return <FaIcon icon={faKey} size={size} className={className} />;
}

export function IconCopy({ size = 14, className }: IconProps) {
  return <FaIcon icon={faCopy} size={size} className={className} />;
}

export function IconCheck({ size = 14, className }: IconProps) {
  return <FaIcon icon={faCheck} size={size} className={className} />;
}

export function IconCheckCircle({ size = 14, className }: IconProps) {
  return <FaIcon icon={faCircleCheck} size={size} className={className} />;
}

export function IconXCircle({ size = 14, className }: IconProps) {
  return <FaIcon icon={faCircleXmark} size={size} className={className} />;
}

export function IconCircleExclamation({ size = 16, className }: IconProps) {
  return <FaIcon icon={faCircleExclamation} size={size} className={className} />;
}

export function IconClock({ size = 13, className }: IconProps) {
  return <FaIcon icon={faClock} size={size} className={className} />;
}

export function IconLink({ size = 14, className }: IconProps) {
  return <FaIcon icon={faLink} size={size} className={className} />;
}

export function IconExternalLink({ size = 14, className }: IconProps) {
  return <FaIcon icon={faArrowUpRightFromSquare} size={size} className={className} />;
}

export function IconSearch({ size = 15, className }: IconProps) {
  return <FaIcon icon={faMagnifyingGlass} size={size} className={className} />;
}

export function IconUsers({ size = 15, className }: IconProps) {
  return <FaIcon icon={faUsers} size={size} className={className} />;
}

export function IconUserPlus({ size = 15, className }: IconProps) {
  return <FaIcon icon={faUserPlus} size={size} className={className} />;
}

export function IconMessageSquare({ size = 15, className }: IconProps) {
  return <FaIcon icon={faCommentDots} size={size} className={className} />;
}

export function IconEdit({ size = 14, className }: IconProps) {
  return <FaIcon icon={faPenToSquare} size={size} className={className} />;
}

export function IconUpload({ size = 14, className }: IconProps) {
  return <FaIcon icon={faUpload} size={size} className={className} />;
}

export function IconPlay({ size = 13, className }: IconProps) {
  return <FaIcon icon={faPlay} size={size} className={className} />;
}

export function IconTrash({ size = 14, className }: IconProps) {
  return <FaIcon icon={faTrash} size={size} className={className} />;
}

export function IconPlus({ size = 14, className }: IconProps) {
  return <FaIcon icon={faPlus} size={size} className={className} />;
}

export function IconSparkles({ size = 14, className }: IconProps) {
  return <FaIcon icon={faWandMagicSparkles} size={size} className={className} />;
}

export function IconRefresh({ size = 14, className }: IconProps) {
  return <FaIcon icon={faArrowsRotate} size={size} className={className} />;
}

export function IconLogout({ size = 13, className }: IconProps) {
  return <FaIcon icon={faRightFromBracket} size={size} className={className} />;
}

export function IconLock({ size = 13, className }: IconProps) {
  return <FaIcon icon={faLock} size={size} className={className} />;
}

export function IconShieldCheck({ size = 17, className }: IconProps) {
  return <FaIcon icon={faShieldHalved} size={size} className={className} />;
}

export function IconShieldLock({ size = 22, className }: IconProps) {
  return <FaIcon icon={faUserLock} size={size} className={className} />;
}

export function IconPhoto({ size = 22, className }: IconProps) {
  return <FaIcon icon={faImage} size={size} className={className} />;
}

export function IconWhatsApp({ size = 15, className }: IconProps) {
  return <FaIcon icon={faWhatsapp} size={size} className={className} />;
}

export function IconEye({
  open,
  size = 16,
  className,
}: {
  open: boolean;
  size?: number;
  className?: string;
}) {
  return <FaIcon icon={open ? faEyeSlash : faEye} size={size} className={className} />;
}

export function IconMenu({ size = 16, className }: IconProps) {
  return <FaIcon icon={faBars} size={size} className={className} />;
}

export function IconBell({ size = 15, className }: IconProps) {
  return <FaIcon icon={faBell} size={size} className={className} />;
}

export function IconChevronDown({ size = 12, className }: IconProps) {
  return <FaIcon icon={faChevronDown} size={size} className={className} />;
}

export function IconCollapse({ size = 14, className }: IconProps) {
  return <FaIcon icon={faAnglesLeft} size={size} className={className} />;
}

export function IconSectionIdentitas({ size = 14, className }: IconProps) {
  return <FaIcon icon={faIdCard} size={size} className={className} />;
}

export function IconSectionMedia({ size = 14, className }: IconProps) {
  return <FaIcon icon={faImages} size={size} className={className} />;
}

export function IconSectionAcara({ size = 14, className }: IconProps) {
  return <FaIcon icon={faCalendarDays} size={size} className={className} />;
}

export function IconSectionKeluarga({ size = 14, className }: IconProps) {
  return <FaIcon icon={faPeopleGroup} size={size} className={className} />;
}

export function IconSectionAmplop({ size = 14, className }: IconProps) {
  return <FaIcon icon={faGift} size={size} className={className} />;
}

export function IconSectionMusik({ size = 14, className }: IconProps) {
  return <FaIcon icon={faMusic} size={size} className={className} />;
}

export function IconSectionStatus({ size = 14, className }: IconProps) {
  return <FaIcon icon={faBoxArchive} size={size} className={className} />;
}

export function IconInvitations({ size = 15, className }: IconProps) {
  return <FaIcon icon={faEnvelopeOpenText} size={size} className={className} />;
}

export function IconFinance({ size = 15, className }: IconProps) {
  return <FaIcon icon={faChartLine} size={size} className={className} />;
}

export function IconDownload({ size = 14, className }: IconProps) {
  return <FaIcon icon={faDownload} size={size} className={className} />;
}

export function IconPrinter({ size = 14, className }: IconProps) {
  return <FaIcon icon={faPrint} size={size} className={className} />;
}

export function IconArrowUp({ size = 13, className }: IconProps) {
  return <FaIcon icon={faArrowUp} size={size} className={className} />;
}

export function IconArrowDown({ size = 13, className }: IconProps) {
  return <FaIcon icon={faArrowDown} size={size} className={className} />;
}

export function IconReceipt({ size = 14, className }: IconProps) {
  return <FaIcon icon={faReceipt} size={size} className={className} />;
}

export function IconPalette({ size = 15, className }: IconProps) {
  return <FaIcon icon={faPalette} size={size} className={className} />;
}

export function IconSettings({ size = 15, className }: IconProps) {
  return <FaIcon icon={faGear} size={size} className={className} />;
}

export function IconMail({ size = 15, className }: IconProps) {
  return <FaIcon icon={faEnvelope} size={size} className={className} />;
}

export function IconMapPin({ size = 14, className }: IconProps) {
  return <FaIcon icon={faLocationDot} size={size} className={className} />;
}

export function IconInstagram({ size = 16, className }: IconProps) {
  return <FaIcon icon={faInstagram} size={size} className={className} />;
}

export function IconTikTok({ size = 15, className }: IconProps) {
  return <FaIcon icon={faTiktok} size={size} className={className} />;
}

export function IconFacebook({ size = 15, className }: IconProps) {
  return <FaIcon icon={faFacebookF} size={size} className={className} />;
}

export function IconYouTube({ size = 16, className }: IconProps) {
  return <FaIcon icon={faYoutube} size={size} className={className} />;
}
