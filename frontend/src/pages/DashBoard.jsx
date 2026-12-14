
import { lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";

import CGPAProgress from "../components/cgpa/CGPAProgress";
import Header from "../components/layout/Header";
import Message from "../components/layout/Message";
import DashboardSkeleton from "../components/ui/DashboardSkeleton";
import { useQuery as useReactQuery } from "@tanstack/react-query";
import { getDashboardCGPA } from "../queries/dashboardQueries";
import { getCurrentUser } from "../queries/userQueries";

const CGPATrend = lazy(() => import("../components/cgpa/CGPATrend"));

export default function DashBoard() {
  const { data: currentUser } = useReactQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 60 * 60 * 1000,
  });

  const userId = currentUser?.id ?? null;

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-cgpa", userId],
    queryFn: getDashboardCGPA,
    enabled: Boolean(userId),
    staleTime: 5 * 60 * 1000,
    gcTime: 7 * 24 * 60 * 60 * 1000,
  });

  return (
    <div
      className="
        min-h-screen overflow-x-hidden
        px-4 pt-4 pb-28 md:pb-8
        md:pl-68 md:pr-6 md:pt-4
        bg-linear-to-br
        from-[#A5D1E1] via-[#199FB1] to-[#0D5C75]
        dark:from-[#0B1F2A] dark:via-[#0F3A47] dark:to-[#021A22]
      "
    >
      <Header
        title="Dashboard"
        subtitle="Track your academic progress"
      />

      <main className="pt-13 md:pt-32 min-h-[calc(100vh-8rem)]">
        {!currentUser || isLoading ? (
          <DashboardSkeleton />
        ) : (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-8 lg:flex-row lg:gap-16">
            <CGPAProgress cgpa={data?.cgpa ?? 0} />

            {data?.cgpa > 0 ? (
              <Suspense fallback={<div className="w-90 md:w-100 lg:w-120 h-70" />}>
                <CGPATrend data={data?.trend ?? []} />
              </Suspense>
            ) : (
              <Message />
            )}
          </div>
        )}
      </main>
    </div>
  );
}