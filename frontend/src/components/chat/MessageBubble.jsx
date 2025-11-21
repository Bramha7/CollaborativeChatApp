import { format } from 'date-fns';

export default function MessageBubble({ message, isOwn, onRunCode }) {
  const timestamp = message.createdAt ? format(new Date(message.createdAt), 'p') : '';

  if (message.messageType === 'code') {
    return (
      <div className={`flex flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 ${isOwn ? 'self-end' : 'self-start'}`}>
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>{message.sender?.fullName ?? 'Unknown'}</span>
          <span>{timestamp}</span>
        </div>
        <pre className="max-w-xl overflow-auto rounded-xl bg-slate-950/70 p-4 text-sm text-slate-100">
          <code>{message.content}</code>
        </pre>
        <button
          onClick={() => onRunCode?.(message)}
          className="self-start rounded-lg border border-brand-500 px-3 py-1 text-xs text-brand-300 hover:bg-brand-500/20"
        >
          Run in sandbox
        </button>
      </div>
    );
  }

  return (
    <div
      className={`max-w-xl rounded-2xl px-4 py-3 text-sm shadow ${
        message.messageType === 'ai'
          ? 'self-start bg-emerald-500/10 text-emerald-200 shadow-emerald-500/10'
          : isOwn
          ? 'self-end bg-brand-500/30 text-white shadow-brand-500/20'
          : 'self-start bg-slate-900/60 text-slate-200 shadow-slate-900/40'
      }`}
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">
          {message.messageType === 'ai' ? 'AI Copilot' : message.sender?.fullName ?? 'Unknown'}
        </span>
        <span className="text-slate-400">{timestamp}</span>
      </div>
      <p className="mt-2 whitespace-pre-wrap">{message.content}</p>
    </div>
  );
}
