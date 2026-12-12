import { TIMELINE_ITEMS, type TimelineItem } from "@/data/content";

export const NAV_ITEMS = [
  { label: "HOME", href: "#home" },
  { label: "SCOREBOARD", href: "/scoreboard" },
  { label: "TEAM", href: "/team" },
  { label: "ABOUT NUCPA", href: "#about" },
  { label: "DETAILS", href: "#details" },
  { label: "CONTACT US", href: "#contact" },
] as const;

export const REGISTRATION_OPEN_ISO = TIMELINE_ITEMS[0].isoDate;
export const REGISTRATION_CLOSE_ISO = TIMELINE_ITEMS[1].isoDate;
export const EVENT_DATE_ISO = TIMELINE_ITEMS[TIMELINE_ITEMS.length - 1].isoDate;

export type RegistrationScheduleState = "upcoming" | "open" | "closed";

export function getNextTimelineStage(nowMs: number = Date.now()): TimelineItem | null {
  for (const item of TIMELINE_ITEMS) {
    if (new Date(item.isoDate).getTime() > nowMs) {
      return item;
    }
  }
  return null;
}

export function getScheduledRegistrationState(
  nowMs: number = Date.now(),
  openIso: string = REGISTRATION_OPEN_ISO,
  closeIso: string = REGISTRATION_CLOSE_ISO
): RegistrationScheduleState {
  const openMs = new Date(openIso).getTime();
  const closeMs = new Date(closeIso).getTime();

  if (nowMs < openMs) return "upcoming";
  if (nowMs > closeMs) return "closed";
  return "open";
}

export function isWithinRegistrationWindow(
  nowMs: number = Date.now(),
  openIso: string = REGISTRATION_OPEN_ISO,
  closeIso: string = REGISTRATION_CLOSE_ISO
): boolean {
  return getScheduledRegistrationState(nowMs, openIso, closeIso) === "open";
}
