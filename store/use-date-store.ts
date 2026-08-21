"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DateActivity } from "@/types";

type DateDraft = {
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  participantIds: string[];
  dressCode: string[];
  activities: DateActivity[];
};

type DateStore = {
  draft: DateDraft;
  updateDraft: (value: Partial<DateDraft>) => void;
  toggleParticipant: (id: string) => void;
  toggleDressCode: (color: string) => boolean;
  addActivity: (activity: DateActivity) => void;
  removeActivity: (id: string) => void;
  resetDraft: () => void;
};

const initialDraft: DateDraft = {
  title: "",
  description: "",
  startsAt: "",
  endsAt: "",
  participantIds: [],
  dressCode: [],
  activities: [],
};

export const useDateStore = create<DateStore>()(
  persist(
    (set, get) => ({
      draft: initialDraft,
      updateDraft: (value) => set((state) => ({ draft: { ...state.draft, ...value } })),
      toggleParticipant: (id) => {
        const selected = get().draft.participantIds;
        set((state) => ({
          draft: {
            ...state.draft,
            participantIds: selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
          },
        }));
      },
      toggleDressCode: (color) => {
        const selected = get().draft.dressCode;
        if (!selected.includes(color) && selected.length >= 3) return false;
        set((state) => ({
          draft: {
            ...state.draft,
            dressCode: selected.includes(color) ? selected.filter((item) => item !== color) : [...selected, color],
          },
        }));
        return true;
      },
      addActivity: (activity) => set((state) => ({ draft: { ...state.draft, activities: [...state.draft.activities, activity] } })),
      removeActivity: (id) => set((state) => ({ draft: { ...state.draft, activities: state.draft.activities.filter((item) => item.id !== id) } })),
      resetDraft: () => set({ draft: initialDraft }),
    }),
    { name: "date-khum-draft" },
  ),
);
