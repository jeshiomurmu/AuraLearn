import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AIProviderType, CloudProviderType, CLOUD_PROVIDERS } from '@/lib/ai/types';

interface CloudProviderSettings {
    apiKey: string;
    baseURL: string;
    model: string;
    temperature: number;
    maxTokens: number;
}

interface SettingsState {
    provider: AIProviderType;
    cloudProvider: CloudProviderType;
    cloudSettings: Record<CloudProviderType, CloudProviderSettings>;
    educationLevel: 'High School' | 'Undergraduate' | 'Graduate' | 'PhD';
    setProvider: (provider: AIProviderType) => void;
    setCloudProvider: (provider: CloudProviderType) => void;
    setCloudSetting: (provider: CloudProviderType, settings: Partial<CloudProviderSettings>) => void;
    setEducationLevel: (level: SettingsState['educationLevel']) => void;
}

const DEFAULT_CLOUD_SETTINGS = Object.fromEntries(
    (Object.keys(CLOUD_PROVIDERS) as CloudProviderType[]).map((id) => [
        id,
        {
            apiKey: '',
            baseURL: CLOUD_PROVIDERS[id].baseURL,
            model: CLOUD_PROVIDERS[id].defaultModel,
            temperature: 0.7,
            maxTokens: 2048,
        },
    ])
) as Record<CloudProviderType, CloudProviderSettings>;

const LEGACY_PROVIDER_MAP: Record<string, { provider: AIProviderType; cloudProvider?: CloudProviderType }> = {
    local: { provider: 'webgpu' },
    webgpu: { provider: 'webgpu' },
    wasm: { provider: 'wasm' },
    cloud: { provider: 'cloud' },
    openai: { provider: 'cloud', cloudProvider: 'openai' },
    anthropic: { provider: 'cloud', cloudProvider: 'anthropic' },
    groq: { provider: 'cloud', cloudProvider: 'groq' },
    gemini: { provider: 'cloud', cloudProvider: 'gemini' },
    google: { provider: 'cloud', cloudProvider: 'gemini' },
};

export const useSettings = create<SettingsState>()(
    persist(
        (set) => ({
            provider: 'webgpu',
            cloudProvider: 'groq',
            cloudSettings: DEFAULT_CLOUD_SETTINGS,
            educationLevel: 'Undergraduate',
            setProvider: (provider) => set({ provider }),
            setCloudProvider: (cloudProvider) => set({ cloudProvider }),
            setCloudSetting: (provider, settings) =>
                set((state) => ({
                    cloudSettings: {
                        ...state.cloudSettings,
                        [provider]: {
                            ...state.cloudSettings[provider],
                            ...settings,
                        },
                    },
                })),
            setEducationLevel: (educationLevel) => set({ educationLevel }),
        }),
        {
            name: 'auralearn-settings',
            version: 1,
            migrate: (persisted: any) => {
                if (!persisted || typeof persisted !== 'object') return persisted;

                
                const mapped = LEGACY_PROVIDER_MAP[persisted.provider];
                if (mapped) {
                    persisted.provider = mapped.provider;
                    if (mapped.cloudProvider) persisted.cloudProvider = mapped.cloudProvider;
                } else if (!['webgpu', 'wasm', 'cloud'].includes(persisted.provider)) {
                    persisted.provider = 'webgpu';
                }

                
                persisted.cloudSettings = { ...DEFAULT_CLOUD_SETTINGS, ...(persisted.cloudSettings || {}) };
                return persisted;
            },
        }
    )
);
