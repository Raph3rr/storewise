import BrandLockup from "./BrandLockup.jsx";

const Block = ({ className = "" }) => <div className={`animate-pulse rounded-md bg-[#E8EFF6] ${className}`} />;

const DashboardSkeleton = () => (
  <div className="min-h-screen bg-surface px-5 py-5 md:px-10">
    <header className="mx-auto flex max-w-7xl items-center justify-between"><BrandLockup slogan /><Block className="h-9 w-28" /></header>
    <main className="mx-auto max-w-7xl pt-24 md:pt-32">
      <Block className="h-3 w-44" />
      <Block className="mt-6 h-12 w-full max-w-2xl md:h-16" />
      <Block className="mt-3 h-12 w-full max-w-xl md:h-16" />
      <Block className="mt-7 h-4 w-full max-w-lg" />
      <Block className="mt-2 h-4 w-full max-w-md" />
      <Block className="mt-9 h-11 w-44" />
    </main>
  </div>
);

export default DashboardSkeleton;
