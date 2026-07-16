import { create } from 'zustand';

export type ExamState = 'IDLE' | 'CONFIGURING' | 'TESTING' | 'GRADING' | 'COMPLETED';

interface ExamStore {
    state: ExamState;
    currentQuestions: { question: string, context: string, correctAnswer?: string }[];
    userAnswers: string[];
    examResults: {
        score: number;
        strongTopics: string[];
        weakTopics: string[];
        analysis: string;
    } | null;
    selectedTopics: string[];

    setState: (state: ExamState) => void;
    setQuestions: (questions: { question: string, context: string, correctAnswer?: string }[]) => void;
    addUserAnswer: (answer: string) => void;
    setResults: (results: ExamStore['examResults']) => void;
    setSelectedTopics: (topics: string[]) => void;
    resetExam: () => void;
}

export const useExamStore = create<ExamStore>((set) => ({
    state: 'IDLE',
    currentQuestions: [],
    userAnswers: [],
    examResults: null,
    selectedTopics: [],

    setState: (state) => set({ state }),
    setQuestions: (questions) => set({ currentQuestions: questions, userAnswers: [] }),
    addUserAnswer: (answer) => set((state) => ({
        userAnswers: [...state.userAnswers, answer]
    })),
    setResults: (results) => set({ examResults: results }),
    setSelectedTopics: (topics) => set({ selectedTopics: topics }),
    resetExam: () => set({
        state: 'IDLE',
        currentQuestions: [],
        userAnswers: [],
        examResults: null,
        selectedTopics: [],
    }),
}));
