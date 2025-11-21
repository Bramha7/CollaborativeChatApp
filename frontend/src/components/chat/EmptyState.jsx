export default function EmptyState({ title, description, action }) {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="max-w-md rounded-3xl border border-white/5 bg-white/5 p-10 text-center backdrop-blur">
        <h3 className="text-xl font-semibold text-white">{title}</h3>
        <p className="mt-3 text-sm text-slate-300">{description}</p>
        {action && <div className="mt-6 flex justify-center">{action}</div>}
      </div>
    </div>
  );
}
