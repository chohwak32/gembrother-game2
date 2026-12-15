import { Component, type ReactNode, type ErrorInfo } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class RootErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || '알 수 없는 렌더링 오류가 발생했습니다.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('RootErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0E0826] text-[#FFF4D6] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl border border-white/15 bg-[#1A1040] p-6 space-y-4">
            <h1 className="text-lg font-bold text-white">화면 렌더링 중 오류가 발생했습니다</h1>
            <p className="text-xs text-neutral-300 bg-[#0E0826] rounded-lg p-3 border border-white/10 break-all">
              {this.state.errorMessage}
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-lg bg-[#FF2E88] px-4 py-2 text-xs font-bold text-white hover:bg-[#E0176F] cursor-pointer"
              >
                페이지 새로고침
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.clear();
                    sessionStorage.clear();
                  } catch {}
                  window.location.reload();
                }}
                className="rounded-lg border border-white/15 bg-[#0E0826] px-4 py-2 text-xs font-medium text-neutral-200 hover:text-white cursor-pointer"
              >
                로컬 캐시 초기화 후 재시작
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  );
}
