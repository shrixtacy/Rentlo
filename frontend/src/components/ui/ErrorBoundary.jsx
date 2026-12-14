import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F4F4EE] px-4">
          <div className="max-w-sm w-full rounded-[28px] bg-white border border-[#111311]/10 p-7 text-center shadow-card">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#111311] text-[#DBFA52]">
              <AlertTriangle size={22} />
            </span>
            <h2 className="mt-4 text-[18px] font-extrabold text-[#111311]">
              Something went wrong
            </h2>
            <p className="mt-1.5 text-[12px] text-[#6B6E68] break-words">
              {this.state.message}
            </p>
            <div className="mt-5 flex gap-2 justify-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111311] px-4 py-2 text-[12px] font-bold text-[#DBFA52] cursor-pointer"
              >
                <RefreshCw size={13} /> Reload
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#111311]/15 px-4 py-2 text-[12px] font-bold text-[#111311] cursor-pointer"
              >
                <Home size={13} /> Home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
