import { useState } from 'react';

const LANG_OPTIONS = ['javascript', 'html', 'css', 'python'];

export default function MessageInput({ onSend }) {
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState('text');
  const [language, setLanguage] = useState(LANG_OPTIONS[0]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!message.trim()) return;

    const payload = {
      content: message,
      messageType: mode,
      codeLanguage: mode === 'code' ? language : undefined,
    };

    await onSend(payload);
    setMessage('');
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex items-center gap-2 text-xs">
        <span className="text-slate-400">Mode:</span>
        <div className="flex gap-2">
          {['text', 'code'].map((value) => (
            <button
              type="button"
              key={value}
              onClick={() => setMode(value)}
              className={`rounded-full px-3 py-1 transition ${
                mode === value ? 'bg-brand-500 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {value.toUpperCase()}
            </button>
          ))}
        </div>
        {mode === 'code' && (
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-200"
          >
            {LANG_OPTIONS.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        )}
        <span className="ml-auto text-slate-500">Tip: start a message with @ai to get guided assistance.</span>
      </div>
      <textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        rows={mode === 'code' ? 8 : 4}
        placeholder={mode === 'code' ? 'Paste or write your code snippet…' : 'Share an update or ask @ai for help…'}
        className="w-full rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-sm text-slate-100 shadow-inner focus:border-brand-500 focus:outline-none"
      />
      <div className="flex justify-end">
        <button
          type="submit"
          className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-medium text-white shadow-lg shadow-brand-500/20 hover:bg-brand-600"
        >
          Send
        </button>
      </div>
    </form>
  );
}
