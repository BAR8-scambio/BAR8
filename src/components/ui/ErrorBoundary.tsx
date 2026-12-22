import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let msg = error.message || 'Si è verificato un errore imprevisto.';
    try {
      const parsed = JSON.parse(msg);
      if (parsed?.error) {
        msg = `Operazione non autorizzata o connessione interrotta (${parsed.operationType || 'read'}).`;
      }
    } catch {
      // plain text error
    }
    return { hasError: true, message: msg };
  }

  componentDidCatch(error: Error) {
    console.error('BAR8 ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF7A00]/15 text-[#FF7A00]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Qualcosa è andato storto</h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#FF7A00] px-5 py-2.5 text-sm font-semibold text-[#0A0A0B] hover:bg-[#E56A00] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Ricarica BAR8
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
