import { moduleRequests } from "../../moduleApi";
import type { ApiRecord, EmptyInput, Page } from "../../apiClient";
import type { SalonPalette } from "../auth/authApi";

interface OpeningDay { weekday: number; is_closed: boolean; opens_at: string | null; closes_at: string | null }
interface ChairInput { name: string; description?: string | null; active?: boolean }
interface ClosureInput {
  name: string;
  closure_date: string;
  is_all_day: boolean;
  repeats_yearly: boolean;
  starts_at: string | null;
  ends_at: string | null;
}
interface ProfileInput { address?: string | null; city?: string | null; country?: string | null; timezone?: string | null }

interface Reads {
  "/salon/opening-hours": OpeningDay[];
  "/salon/chairs": Page<ChairInput & { id: number }>;
  "/salon/closures": Page<ClosureInput & { id: number }>;
  "/salon/profile": ProfileInput & { name: string; phone: string | null; email: string | null; today: string; timezones?: string[]; logo_path: string | null };
  [path: `/salon/chairs/${number}`]: ApiRecord;
  [path: `/salon/closures/${number}`]: ApiRecord;
  "/salon/subscription": ApiRecord;
}

interface Writes {
  "/salon/profile": ProfileInput | FormData;
  "/salon/profile/logo": FormData;
  "/salon/theme": { brand_theme: string; brand_palette: SalonPalette | null };
  "/salon/chairs": ChairInput;
  [path: `/salon/chairs/${number}`]: ChairInput;
  [path: `/salon/chairs/${number}/deactivate`]: EmptyInput;
  "/salon/opening-hours": { days: OpeningDay[] };
  "/salon/closures": ClosureInput;
  [path: `/salon/closures/${number}`]: ClosureInput | EmptyInput;
}

export const { useData: useSettingsData, useSave: useSettingsSave } = moduleRequests<Reads, Writes>();

export function settingsLogo(path?: string | null) {
  return path ? `/storage/${path}` : "";
}

export function weekSchedule(rows: OpeningDay[]) {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  return days.map((day, index) => {
    const weekday = index + 1;
    const record = rows.find((item) => Number(item.weekday) === weekday);
    return {
      day, weekday, closed: Boolean(record?.is_closed ?? true),
      opens: record?.opens_at?.slice(0, 5) ?? "09:00",
      closes: record?.closes_at?.slice(0, 5) ?? "18:00",
    };
  });
}


export function schedulePayload(schedule: ReturnType<typeof weekSchedule>) {
  return {
    days: schedule.map(({ weekday, closed, opens, closes }) => ({
      weekday, is_closed: closed, opens_at: closed ? null : opens, closes_at: closed ? null : closes,
    })),
  };
}
