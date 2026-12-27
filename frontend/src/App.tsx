function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-white">
      <section className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-2xl md:p-12">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-sky-400">
          Analytics Copilot
        </p>
        <h1 className="text-3xl font-bold leading-tight md:text-5xl">
          Text-to-SQL Analytics Copilot
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
          Ask questions about your business data in natural language. This
          foundation prepares the interface for safe SQL generation, validation,
          read-only execution, and clear analytical visualizations.
        </p>
        <div className="mt-8 inline-flex rounded-lg border border-sky-500/40 bg-sky-500/10 px-4 py-2 text-sm text-sky-300">
          Phase 1 foundation
        </div>
      </section>
    </main>
  );
}

export default App;
