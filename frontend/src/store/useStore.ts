import { create } from 'zustand';

interface AppState {
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;

  selectedStaffId: string | null;
  setSelectedStaffId: (id: string | null) => void;

  selectedClientId: string | null;
  setSelectedClientId: (id: string | null) => void;

  viewMode: 'calendar' | 'list' | 'staff' | 'client';
  setViewMode: (mode: 'calendar' | 'list' | 'staff' | 'client') => void;
}

export const useStore = create<AppState>((set) => ({
  selectedDate: new Date(),
  setSelectedDate: (date) => set({ selectedDate: date }),

  selectedStaffId: null,
  setSelectedStaffId: (id) => set({ selectedStaffId: id }),

  selectedClientId: null,
  setSelectedClientId: (id) => set({ selectedClientId: id }),

  viewMode: 'calendar',
  setViewMode: (mode) => set({ viewMode: mode }),
}));
