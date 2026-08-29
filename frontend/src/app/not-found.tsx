import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
      <h2 className="text-2xl font-bold text-slate-800">404 - Flight Route Not Found</h2>
      <p className="text-sm text-slate-500 mt-2 mb-4">The page or route you are looking for does not exist.</p>
      <Link href="/" className="px-4 py-2 bg-sky-600 text-white font-bold rounded-xl text-xs">
        Return Home
      </Link>
    </div>
  );
}
