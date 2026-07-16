import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/+esm';

env.allowLocalModels = true;
env.localModelPath = '/models/';
env.useBrowserCache = true;

let extractor = null;

self.onmessage = async (event) => {
    const { text, type } = event.data;
    if (type === 'init') {
        try {
            extractor = await pipeline('feature-extraction', 'all-MiniLM-L6-v2');
            self.postMessage({ type: 'ready' });
        } catch (e) {
            self.postMessage({ type: 'error', error: e.message });
        }
        return;
    }
    if (type === 'embed') {
        try {
            const output = await extractor(text, { pooling: 'mean', normalize: true });
            self.postMessage({ type: 'result', embedding: Array.from(output.data) });
        } catch (error) {
            self.postMessage({ type: 'error', error: error.message });
        }
    }
};