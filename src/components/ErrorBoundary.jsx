import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('AWS Globe crashed:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center p-6 text-center bg-slate-950 text-slate-100">
          <div className="glass rounded-2xl max-w-lg p-6">
            <h1 className="text-2xl font-bold mb-3">Viewer failed to load</h1>
            <p className="text-sm text-slate-300 mb-4">
              A runtime error occurred while starting the globe. The app is still available, but the 3D scene could not finish loading.
            </p>
            <pre className="text-xs text-rose-300 whitespace-pre-wrap overflow-auto max-h-56 text-left">
              {String(this.state.error?.message || this.state.error || 'Unknown error')}
            </pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
