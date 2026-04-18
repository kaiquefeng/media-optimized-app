type LogPanelProps = {
  logs: string[];
};

export function LogPanel({ logs }: LogPanelProps) {
  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-slate-950 p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-300">Log</h2>
      <pre className="max-h-96 min-h-72 overflow-auto whitespace-pre-wrap text-xs leading-5 text-cyan-100">{logs.join("\n")}</pre>
    </section>
  );
}
