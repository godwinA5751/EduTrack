
import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  FaHome,
  FaLayerGroup,
  FaUser,
  FaLock,
  FaUserShield,
  FaTimes,
  FaEllipsisH,
} from "react-icons/fa";
import { clearLocalAuthSession, supabase } from "../../lib/supabaseClient";
import { useQueryClient } from "@tanstack/react-query";
import { createUserPersister } from "../../lib/queryPersister";

export default function Sidebar({ icon, name, role }) {
  const [showMore, setShowMore] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const menuItems = [
    { name: "Dashboard", icon: <FaHome />, href: "/dashboard" },
    { name: "Levels", icon: <FaLayerGroup />, href: "/levels" },
    { name: "Profile", icon: <FaUser />, href: "/profile" },

    ...(role === "admin"
      ? [{ name: "Admin", icon: <FaUserShield />, href: "/admin" }]
      : []),

    { name: "Change Password", icon: <FaLock />, href: "/change-password" },
    {
      name: "Logout",
      icon: <FaTimes />,
      href: "/login",
      action: async () => {
        try {
          if (!navigator.onLine) {
            const {
              data: { session },
              error,
            } = await supabase.auth.getSession();

            if (error) throw error;

            const userId = session?.user?.id;

            queryClient.clear();

            if (userId) {
              await createUserPersister(userId).removeClient();
            }

            clearLocalAuthSession();
            window.location.replace("/login");
            return;
          }

          const { error } = await supabase.auth.signOut();

          if (error) throw error;

          navigate("/login", { replace: true });
        } catch {
          return;
        }
      },
    },
  ];

  const renderMenuItem = (item, mobile = false) => (
    <NavLink
      key={item.name}
      to={item.href}
      onClick={async (e) => {
        if (item.action) {
          e.preventDefault();
          await item.action();
        }
      }}
      className={({ isActive }) =>
        mobile
          ? `flex flex-col items-center justify-center gap-1 min-w-0 flex-1 py-2 text-xs transition-colors ${
              isActive ? "text-white" : "text-white/60 hover:text-white"
            }`
          : `flex items-center gap-3 p-3 pl-5 rounded-xl transition-all duration-200 ${
              isActive
                ? "bg-white/30 dark:bg-white/10 text-white"
                : "text-white/70 hover:bg-white/20 dark:hover:bg-white/5 hover:text-white"
            }`
      }
    >
      <span className={mobile ? "text-xl" : "text-lg"}>
        {item.icon}
      </span>
      <span className={mobile ? "truncate" : "font-medium"}>
        {item.name}
      </span>
    </NavLink>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="
          hidden md:flex fixed left-0 top-0 z-40
          h-dvh w-64 p-6
          flex-col justify-between
          bg-linear-to-br
        from-[#A5D1E1] via-[#199FB1] to-[#0D5C75]
        dark:from-[#0B1F2A] dark:via-[#0F3A47] dark:to-[#021A22]
          backdrop-blur-xl shadow-xl
          border-r border-white/20
        "
      >
        <div>
          <div className="mt-5 mb-10 flex items-center gap-3">
            <img
              src="/logo.PNG"
              alt="EduTrack Logo"
              className="w-9 h-9 object-contain"
            />
            <h1 className="text-2xl font-bold text-white">
              EduTrack
            </h1>
          </div>

          <nav>
            <ul className="flex flex-col gap-2">
              {menuItems.map((item) => (
                <li key={item.name}>
                  {renderMenuItem(item)}
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-3 border-t border-white/20 pt-5">
          <div className="w-10 h-10 shrink-0 rounded-full bg-[#A7EBF2]/50 dark:bg-[#0F3A47]/50 flex items-center justify-center font-bold text-white">
            {icon}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {name}
            </p>
            <p className="text-xs text-white/70 capitalize">
              {role}
            </p>
          </div>
        </div>
      </aside>
      {showMore && (
        <button
          type="button"
          className="
            md:hidden fixed inset-0 z-40
            bg-black/10
            cursor-default
          "
          onClick={() => setShowMore(false)}
          aria-label="Close More menu"
        />
      )}
      {/* Mobile Bottom Navigation */}
      <nav
        className="
          mobile-bottom-nav
          md:hidden fixed bottom-[calc(0.5rem+env(safe-area-inset-bottom))] left-4 right-4 z-50
          bg-linear-to-br
          from-[#A5D1E1] via-[#1c707b] to-[#0D5C75]
          dark:from-[#0B1F2A] dark:via-[#0F3A47] dark:to-[#021A22]
          backdrop-blur-xl
          shadow-2xl
          px-1 py-1 rounded-3xl
        "
      >
        {/* More Menu */}
        {showMore && (
          <div
            className="
              absolute bottom-full right-3 mb-3 z-10
              w-52 rounded-2xl
          bg-linear-to-br
          from-[#A5D1E1] via-[#1c707b] to-[#0D5C75]
          dark:from-[#0B1F2A] dark:via-[#0F3A47] dark:to-[#021A22] shadow-xl p-2
            "
          >
            {menuItems
              .filter((item) =>
                ["Change Password", "Logout"].includes(item.name)
              )
              .map((item) => (
                <div key={item.name} onClick={() => setShowMore(false)}>
                  {renderMenuItem(item)}
                </div>
              ))}
          </div>
        )}

        <ul className="flex items-stretch justify-around">
          {menuItems
            .filter((item) =>
              ["Dashboard", "Levels", "Profile", "Admin"].includes(item.name)
            )
            .map((item) => (
              <li key={item.name} className="flex flex-1">
                <div
                  className="flex flex-1"
                  onClick={() => setShowMore(false)}
                >
                  {renderMenuItem(item, true)}
                </div>
              </li>
            ))
          }

          <li className="flex flex-1">
            <button
              type="button"
              onClick={() => setShowMore((prev) => !prev)}
              className={`flex flex-col items-center justify-center gap-1 flex-1 py-2 text-xs transition-colors ${
                showMore
                  ? "text-white"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <FaEllipsisH className="text-xl" />
              <span>More</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
