import { pipeline, env } from '@xenova/transformers';
import { EMBEDDING_MODEL_ID } from '@/lib/ai/constants';


env.allowLocalModels = false;
env.useBrowserCache = true;
env.remoteHost = 'https://huggingface.co';

let extractor: any = null;


self.onmessage = async (event) => {
    const { text, type } = event.data;

    if (type === 'embed') {
        try {
            if (!extractor) {
                
                extractor = await pipeline('feature-extraction', EMBEDDING_MODEL_ID);
            }

            const output = await extractor(text, { pooling: 'mean', normalize: true });

            
            self.postMessage({
                type: 'result',
                embedding: Array.from(output.data)
            });
        } catch (error: any) {
            self.postMessage({
                type: 'error',
                error: error.message
            });
        }
    }
};