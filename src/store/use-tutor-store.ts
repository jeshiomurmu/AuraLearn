import { create } from 'zustand';

interface TutorStore {
    selectedDocId: number | null;
    setSelectedDocId: (id: number | null) => void;
    selectedCourseId: number | null;
    setSelectedCourseId: (id: number | null) => void;
}

export const useTutorStore = create<TutorStore>((set) => ({
    selectedDocId: null,
    setSelectedDocId: (id) => set({ selectedDocId: id }),
    selectedCourseId: null,
    setSelectedCourseId: (id) => set({ selectedCourseId: id }),
}));
