export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-[#070711] text-zinc-100 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/4 h-[28rem] w-[28rem] rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[24rem] w-[24rem] rounded-full bg-violet-600/15 blur-[120px]" />
      </div>
      <div className="relative text-center max-w-md">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-blue-500 shadow-[0_20px_60px_-10px_rgba(99,102,241,0.6)] mb-7" />
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Business not found
        </h1>
        <p className="mt-2.5 text-sm text-zinc-500 leading-relaxed">
          We couldn&apos;t find a client with that slug. Check the URL or
          contact your administrator.
        </p>
      </div>
    </div>
  );
}
