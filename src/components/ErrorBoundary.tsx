import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Непредвиденная ошибка интерфейса',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Studio UI ErrorBoundary:', error, info);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center p-6 text-[#222222]">
          <div className="max-w-md w-full bg-white border border-[#DDDDDD] rounded-2xl p-8 text-center shadow-sm">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#FFF0F3] text-[#FF385C] flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold text-[#222222] mb-2">
              Произошел сбой отображения
            </h1>
            <p className="text-sm text-[#6A6A6A] mb-6 leading-relaxed">
              Попробуйте обновить страницу. Ваши данные в базе студии не затронуты.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF385C] hover:bg-[#E00B41] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Обновить страницу</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
