import { useState, useMemo } from 'react';
import { useAuthStore } from '../../store/authStore.js';
import MessageBubble from './MessageBubble.jsx';
import CodeRunner from './CodeRunner.jsx';

export default function ChatWindow({ messages, roomName }) {
  const currentUser = useAuthStore((state) => state.user);
  const [activeSnippet, setActiveSnippet] = useState(null);

  const sortedMessages = useMemo(() => [...messages].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)), [messages]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="border-b border-slate-800 bg-slate-900/40 px-6 py-4">
        <h2 className="text-lg font-semibold text-white">{roomName ?? 'Chat room'}</h2>
        <p className="text-sm text-slate-400">@ai to summon your AI copilot</p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto bg-slate-950 px-6 py-6">
        {sortedMessages.map((message) => (
          <MessageBubble
            key={message._id ?? message.createdAt}
            message={message}
            isOwn={
              message.sender?._id === currentUser?.id ||
              message.sender?.id === currentUser?.id ||
              message.senderId === currentUser?.id
            }
            onRunCode={() => setActiveSnippet(message)}
          />
        ))}
        {!sortedMessages.length && (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            Start the conversation with a friendly hello or @ai for instant help.
          </div>
        )}
      </div>

      <div className="border-t border-slate-800 bg-slate-900/60 px-6 py-4">
        <CodeRunner snippet={activeSnippet} />
      </div>
    </div>
  );
}
