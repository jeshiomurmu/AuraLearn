import { NextRequest, NextResponse } from 'next/server'
import { genAI, AI_MODEL, buildSystemPrompt } from '@/lib/ai/gemini'
import { getRAGContext } from '@/lib/ai/rag'
import { getAuthedContext } from '@/lib/auth/get-user'
import { PersonaType } from '@/types/ai';
import { PERSONA_PROMPTS } from '@/lib/ai/personas';

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { userId } = ctx

  try {
    const contentType = req.headers.get('content-type')
    let messages, mode, conversationId, useRag, imageBase64, persona, educationLevel

    if (contentType?.includes('multipart/form-data')) {
      const formData = await req.formData()
      messages = JSON.parse(formData.get('messages') as string)
      mode = formData.get('mode') as string
      conversationId = formData.get('conversationId') as string
      useRag = formData.get('useRag') === 'true'
      imageBase64 = formData.get('image') as string
      persona = formData.get('persona') as string
      educationLevel = formData.get('educationLevel') as string
    } else {
      const body = await req.json()
      messages = body.messages
      mode = body.mode
      conversationId = body.conversationId
      useRag = body.useRag
      persona = body.persona
      educationLevel = body.educationLevel
    }

    
    let systemPrompt = buildSystemPrompt(mode, { educationLevel })

    
    const selectedPersona = (persona as PersonaType) in PERSONA_PROMPTS ? (persona as PersonaType) : 'ENCOURAGING'
    systemPrompt += `\n\nPERSONA AND TONE GUIDELINES:\n${PERSONA_PROMPTS[selectedPersona]}`

    if (useRag) {
      const lastUserMessage = messages.findLast((m: any) => m.role === 'user')?.content ?? ''
      const context = await getRAGContext(userId, lastUserMessage)
      if (context) {
        systemPrompt += `\n\nRELEVANT CONTEXT FROM DOCUMENTS:\n${context}\n\nStrictly ground your answer in this context and cite [Source N].`
      }
    }

    const model = genAI.getGenerativeModel({
      model: AI_MODEL,
      systemInstruction: systemPrompt,
    })

    const lastMessage = messages[messages.length - 1].content

    const promptParts: any[] = []
    if (imageBase64) {
      promptParts.push({
        inlineData: {
          data: imageBase64.split(',')[1],
          mimeType: 'image/jpeg'
        }
      })
      systemPrompt += `\n\nYOU ARE NOW IN HOMEWORK ASSISTANT MODE.
      1. Analyze the attached image carefully.
      2. Identify the problem and the user's question.
      3. Provide a STEP-BY-STEP solution.
      4. Explain the underlying concepts.
      5. Do not just give the answer; teach the student how to solve it.`
    }
    promptParts.push({ text: lastMessage })

    const result = await model.generateContentStream({
      contents: [{ role: 'user', parts: promptParts }],
    })

    const stream = new ReadableStream({
      async start(controller) {
        for await (const chunk of result.stream) {
          const text = chunk.text()
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ text })}\n\n`))
        }
        controller.close()
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error: any) {
    console.error('Chat error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
