export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center p-16 gap-6">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 border-4 border-primary/10 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        <div className="absolute inset-4 border-2 border-secondary/20 rounded-full"></div>
        <div className="absolute inset-4 border-2 border-b-secondary border-t-transparent border-r-transparent border-l-transparent rounded-full animate-spin-slow"></div>
      </div>
      <p className="text-secondary-text font-black text-sm uppercase tracking-widest animate-pulse">Finding best help near you...</p>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="neumorphic-card p-6 animate-pulse">
      <div className="flex gap-5">
        <div className="w-20 h-20 bg-gray-200/50 rounded-2xl shadow-inner"></div>
        <div className="flex-1 space-y-4">
          <div className="h-5 bg-gray-200/50 rounded-lg w-3/4"></div>
          <div className="h-3 bg-gray-200/50 rounded-lg w-1/2"></div>
          <div className="h-3 bg-gray-200/50 rounded-lg w-1/4"></div>
        </div>
      </div>
      <div className="mt-8 flex gap-4">
        <div className="h-12 bg-gray-200/50 rounded-2xl flex-1"></div>
        <div className="h-12 bg-gray-200/50 rounded-2xl flex-1"></div>
      </div>
    </div>
  );
}
