import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
        <Compass className="w-8 h-8" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
        404 Error
      </p>
      <h1 className="text-3xl font-bold text-slate-900 mt-2">
        Page not found
      </h1>
      <p className="text-sm text-slate-500 mt-2 max-w-md">
        Sorry, we couldn&apos;t find the page you&apos;re looking for. It may have been
        moved or deleted.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>
    </div>
  );
}
