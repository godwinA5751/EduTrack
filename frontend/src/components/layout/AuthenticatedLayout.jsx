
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

      <Outlet />
    </>
  );
}
