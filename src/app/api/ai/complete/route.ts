import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { CLOUD_PROVIDERS, CloudProviderType } from '@/lib/ai/types';
import { buildTutorSystemPrompt } from '@/lib/ai/tutor-prompt';

export const runtime = 'nodejs';

function resolveServerKey(provider: CloudProviderType): string | undefined {
    const meta = CLOUD_PROVIDERS[provider];
    if (!meta) return undefined;
    
    
    const ordered = [...meta.envVars].sort(
        (a, b) => Number(a.startsWith('NEXT_PUBLIC_')) - Number(b.startsWith('NEXT_PUBLIC_'))
    );
    for (const name of ordered) {
        const value = process.env[name];
        if (value) return value;
    }
    return undefined;
}

export async function POST(req: NextRequest) {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    let body: any;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const { provider, model, baseURL, prompt, context = '', educationLevel, temperature } = body ?? {};

    if (!prompt || typeof prompt !== 'string') {
        return NextResponse.json({ error: 'Missing "prompt"' }, { status: 400 });
    }

    const cloudProvider = (provider ?? 'groq') as CloudProviderType;
    const meta = CLOUD_PROVIDERS[cloudProvider];
    if (!meta) {
        return NextResponse.json({ error: `Unknown provider "${cloudProvider}"` }, { status: 400 });
    }

    const apiKey = resolveServerKey(cloudProvider);
    if (!apiKey) {
        
        return NextResponse.json(
            { error: `No server API key is configured for ${cloudProvider}.` },
            { status: 501 }
        );
    }

    const url = `${(baseURL || meta.baseURL).replace(/\/+$/, '')}/chat/completions`;

    let upstream: Response;
    try {
        upstream = await fetch(url, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: model || meta.defaultModel,
                messages: [
                    { role: 'system', content: buildTutorSystemPrompt(context, educationLevel) },
                    { role: 'user', content: prompt },
                ],
                stream: true,
                temperature: typeof temperature === 'number' ? temperature : 0.6,
            }),
        });
    } catch (err: any) {
        return NextResponse.json({ error: `Failed to reach ${cloudProvider}: ${err?.message}` }, { status: 502 });
    }

    if (!upstream.ok || !upstream.body) {
        const detail = await upstream.text().catch(() => '');
        return NextResponse.json(
            { error: `Upstream ${cloudProvider} error (${upstream.status}): ${detail.slice(0, 300)}` },
            { status: 502 }
        );
    }

    
    
    return new Response(upstream.body, {
        status: 200,
        headers: {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
        },
    });
}
