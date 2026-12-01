"use client";

import {
  seedAnnouncements,
  seedChores,
  seedEvents,
  seedShop,
  type Announcement,
  type Chore,
  type FamilyEvent,
  type ShopItem,
} from "@/data/seed";

const KEY = "casa-family-v1";

export type CasaState = {
  chores: Chore[];
  shop: ShopItem[];
  events: FamilyEvent[];
  announcements: Announcement[];
};

export const defaultState: CasaState = {
  chores: seedChores,
  shop: seedShop,
  events: seedEvents,
  announcements: seedAnnouncements,
};

export function loadState(): CasaState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<CasaState>;
    return {
      chores: parsed.chores ?? defaultState.chores,
      shop: parsed.shop ?? defaultState.shop,
      events: parsed.events ?? defaultState.events,
      announcements: parsed.announcements ?? defaultState.announcements,
    };
  } catch {
    return defaultState;
  }
}

export function saveState(state: CasaState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(state));
}
