import React from 'react'
import { ChatInterface } from '@/components/chat/ChatInterface'

export default async function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params
  return (
    <div className="h-full flex flex-col">
      <ChatInterface conversationId={conversationId} />
    </div>
  )
}
