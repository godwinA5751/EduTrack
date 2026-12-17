
import { Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "./SideBar";
import { getCurrentUser } from "../../queries/userQueries";

export default function AuthenticatedLayout() {
  const { data: user } = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 60 * 60 * 1000,
    gcTime: 7 * 24 * 60 * 60 * 1000,
  });

  const initial = user?.full_name?.charAt(0) || "?";

  return (
    <>
      {user && (
        <Sidebar
          icon={initial}
          name={user.full_name}
          role={user.role}
        />
      )}

      <main
        className="
          h-dvh min-h-0
          overflow-hidden
          md:ml-64
          bg-linear-to-br
          from-[#A5D1E1] via-[#1c707b] to-[#0D5C75]
          dark:from-[#0B1F2A] dark:via-[#0F3A47] dark:to-[#021A22]
        "
      >
        <Outlet />
      </main>
    </>
  );
}
