import React from 'react';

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
      message: error.message || '發生未預期的錯誤',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyText = '系統讀取或同步資料時遇到暫時性問題，請重新整理再試一次。';
      if (this.state.message.includes('Quota exceeded')) {
        friendlyText = '今日免費資料庫讀寫額度已達上限，將於明日太平洋時間午夜重置。';
      } else if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyText = '目前的帳號權限不足或尚未登入驗證，請重新登入後再試。';
      }

      return (
        <div className="min-h-screen bg-[#FBF8F3] text-[#382B22] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E6DACA] rounded-2xl p-8 space-y-4">
            <h1 className="font-display text-2xl font-semibold text-[#382B22]">
              暫時無法載入畫面
            </h1>
            <p className="text-sm leading-relaxed text-[#655346]">{friendlyText}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#A25228] hover:bg-[#8C4520] rounded-lg cursor-pointer"
            >
              重新整理頁面
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
