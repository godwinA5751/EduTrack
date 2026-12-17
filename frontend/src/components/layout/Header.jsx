
import HeaderSkeleton from "../ui/HeaderSkeleton";

export default function Header({ title, subtitle }) {
  return (
    <header
      className="
        fixed top-4 left-4 right-4 md:left-68 md:right-6
        z-30 rounded-3xl p-5 sm:p-6 shadow-lg
          bg-linear-to-br
          from-[#A5D1E1] via-[#1c707b] to-[#0D5C75]
          dark:from-[#0B1F2A] dark:via-[#0F3A47] dark:to-[#021A22]
      "
    >
      <div>
        <h1 className="text-white text-xl sm:text-2xl font-bold">
          {title}
        </h1>

        {subtitle && (
          <p className="text-white/80 text-sm mt-1">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
}
