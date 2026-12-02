import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import DashboardSkeleton from "../components/common/DashboardSkeleton.jsx";
import BrandLockup from "../components/common/BrandLockup.jsx";
import heroVisual from "../assets/images/storewise-homepage-hero.webp";

const Landing = () => {
  const { user, loading } = useAuth();
  if (loading) return <DashboardSkeleton />;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="flex h-[100svh] min-h-0 flex-col overflow-hidden bg-[#F7F9FC]">
      <header className="mx-auto flex w-full max-w-[1360px] flex-none items-center px-4 py-2 sm:px-6 lg:px-8">
        <Link to="/" aria-label="StoreWise home" className="inline-flex">
          <BrandLockup slogan />
        </Link>
      </header>

      <main className="flex min-h-0 flex-1">
        <section
          className="relative flex h-full min-h-0 w-full flex-1 overflow-hidden bg-[#E8EFF6]"
          style={{
            backgroundImage: `url(${heroVisual})`,
            backgroundPosition: "right center",
            backgroundSize: "cover",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#F7F9FC]/95 via-[#F7F9FC]/28 to-transparent lg:bg-gradient-to-r lg:from-[#F7F9FC]/95 lg:via-[#F7F9FC]/78 lg:to-transparent"
          />

          <div className="relative z-10 flex h-full min-h-0 w-full items-center p-3 sm:p-5 lg:p-12 xl:p-16">
            <div className="w-full max-w-xl rounded-xl bg-white/90 p-4 shadow-sm backdrop-blur-sm sm:p-6 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-0">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand sm:mb-3">
                Sales and stock, together
              </p>
              <h1 className="max-w-xl text-[clamp(1.65rem,6vw,3rem)] font-semibold leading-tight tracking-tight text-brand-dark sm:text-4xl lg:text-5xl">
                Your purchases, stock and sales in one place.
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-5 text-gray-600 sm:mt-4 sm:text-base sm:leading-6">
                Record what you buy, keep stock up to date, and track the sales that follow.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 sm:mt-5 sm:gap-2.5">
                <Link
                  to="/register"
                  className="inline-flex min-h-10 items-center justify-center rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:min-h-11 sm:px-5 sm:py-3"
                >
                  Create a free account
                </Link>
                <Link
                  to="/login"
                  className="inline-flex min-h-10 items-center justify-center rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-brand-dark transition-colors hover:bg-[#E8EFF6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:min-h-11 sm:px-5 sm:py-3"
                >
                  Log in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Landing;
