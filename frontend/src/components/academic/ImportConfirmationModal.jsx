import { createPortal } from "react-dom";

export default function ImportConfirmationModal({
  open,
  importing,
  courseCount,
  totalUnits,
  level,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    createPortal(
      <div
          className="fixed inset-0 z-100 flex items-center justify-center
          bg-black/60 backdrop-blur-sm px-4 py-6"
        >
          <div
            role="dialog"
          aria-modal="true"
          aria-labelledby="import-modal-title"
          className="w-full max-w-md rounded-3xl border border-white/20
          bg-white p-6 shadow-2xl dark:bg-[#0B2732]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center
              rounded-2xl bg-[#199FB1]/10 text-2xl">
              📥
            </div>

            <div>
              <h2
                id="import-modal-title"
                className="text-lg font-bold text-gray-800 dark:text-white"
              >
                Confirm Result Import
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Final confirmation required
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-[#199FB1]/10 p-4 dark:bg-white/5">
            <div className="flex justify-between py-2 text-sm">
              <span className="text-gray-500 dark:text-gray-400">
                Destination
              </span>
              <span className="font-bold text-[#199FB1]">
                Level {level}
              </span>
            </div>

            <div className="flex justify-between border-t border-gray-200 py-2 text-sm dark:border-white/10">
              <span className="text-gray-500 dark:text-gray-400">
                Total courses
              </span>
              <span className="font-bold text-gray-800 dark:text-white">
                {courseCount}
              </span>
            </div>

            <div className="flex justify-between border-t border-gray-200 py-2 text-sm dark:border-white/10">
              <span className="text-gray-500 dark:text-gray-400">
                Total units
              </span>
              <span className="font-bold text-gray-800 dark:text-white">
                {totalUnits}
              </span>
            </div>
          </div>

          <p className="mt-5 text-sm leading-6 text-gray-600 dark:text-gray-300">
            You are about to import {courseCount} courses into Level {level}.
            Missing semesters will be created automatically.
          </p>

          <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
            Please ensure you have reviewed all course codes, units, grades
            and semesters. This operation cannot be undone from this screen.
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onCancel}
              disabled={importing}
              className="flex-1 rounded-xl border border-gray-300 px-4 py-3
              text-sm font-semibold text-gray-700 transition hover:bg-gray-100
              disabled:opacity-50 dark:border-white/20 dark:text-white
              dark:hover:bg-white/10"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={importing}
              className="flex-1 rounded-xl bg-[#0D5C75] px-4 py-3
              text-sm font-semibold text-white transition hover:bg-[#08485D]
              disabled:cursor-not-allowed disabled:opacity-50"
            >
              {importing ? "Importing..." : "Confirm Import"}
            </button>
          </div>
        </div>
      </div>,
      document.body
    )
  );
}