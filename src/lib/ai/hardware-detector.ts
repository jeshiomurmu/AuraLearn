export async function detectHardwareCapabilities() {
    const capabilities = {
        hasWebGPU: false,
        hasWASM: true, 
        ramEstimate: 0,
    };

    if (typeof window !== 'undefined') {
        
        if ('gpu' in navigator) {
            try {
                const adapter = await (navigator as any).gpu.requestAdapter();
                if (adapter) {
                    capabilities.hasWebGPU = true;
                }
            } catch (e) {
                capabilities.hasWebGPU = false;
            }
        }

        
        
        const nav = navigator as any;
        if (nav.deviceMemory) {
            capabilities.ramEstimate = nav.deviceMemory;
        }
    }

    return capabilities;
}