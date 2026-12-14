import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import toast from "react-hot-toast";
import { useNavigate, useLocation } from "react-router-dom";
import { FaArrowLeft, FaTrash, FaEdit } from "react-icons/fa";
import CoursesSkeleton from "../components/ui/CoursesSkeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCourses } from "../queries/courseQueries";
import {
  buildCourse,
  validateCourse,
  GRADE_POINTS,
  refreshAcademicData,
  addCourse,
  deleteCourse,
  updateCourse,
  createOfflineCourse,
  updateOfflineCourse,
  deleteOfflineCourse,
  recalculateOfflineAcademicStats,
} from "../services/academic";
import EditCourseModal from "../components/cgpa/EditCourseModal";
import { getCurrentUser } from "../queries/userQueries";

export default function Courses() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const searchParams = new URLSearchParams(location.search);

  const level = Number(searchParams.get("level")) || null;
  const semester = Number(searchParams.get("semester")) || null;
  const semesterId = searchParams.get("semesterId") || null;

  
  const [form, setForm] = useState({ code: "", unit: "", grade: "" });
  const [message, setMessage] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const showMessage = (text) => {
      setMessage(text);
      setTimeout(() => setMessage(""), 2500);
  };

  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const [editForm, setEditForm] = useState({
    code: "",
    unit: "",
    grade: "",
  });

  const { data: currentUser } = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 60 * 60 * 1000,
  });

  const userId = currentUser?.id ?? null;

  const refreshOfflineAcademicStats = async () => {
    try {
      await recalculateOfflineAcademicStats({
        userId,
        queryClient,
      });
    } catch {
      return;
    }
  };

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["courses", semesterId, userId],
    queryFn: () => getCourses(semesterId),
    enabled: Boolean(semesterId) && Boolean(userId),
    staleTime: 10 * 60 * 1000,
    gcTime: 7 * 24 * 60 * 60 * 1000,
  });

  const openEditModal = (course) => {
    setSelectedCourse(course);
  
    setEditForm({
      code: course.code,
      unit: course.unit,
      grade: course.grade,
    });
  
    setShowEditModal(true);
  };

  const handleEditChange = (e) => {
    setEditForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  /* ───────────────────────── GUARD ───────────────────────── */
  useEffect(() => {
    if (!semesterId || !level || !semester) {
      navigate("/levels", { replace: true });
    }
  }, [semesterId, level, semester, navigate]);
  
  /* ───────────────────────── HANDLERS ───────────────────────── */
  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  /* ───────────────────────── ADD COURSE (OPTIMISTIC) ───────────────────────── */
  const addCourseHandler = async () => {
    const validationError = validateCourse(form);

    if (validationError) {
      showMessage(validationError);
      return;
    }

    const normalizedCode = form.code.trim().toUpperCase();

    const courseExists = courses.some(
      (course) =>
        course.code.trim().toUpperCase() === normalizedCode
    );

    if (courseExists) {
      toast.error("Course already exists in this semester.");
      return;
    }

    if (isAdding) return;

    const newCourse = buildCourse(form, semesterId);

    setIsAdding(true);

    try {
      // OFFLINE: Save locally and update the query cache.
      if (!navigator.onLine) {
        const localCourse = await createOfflineCourse(
          userId,
          newCourse
        );

        queryClient.setQueryData(
          ["courses", semesterId, userId],
          (oldCourses = []) => [...oldCourses, localCourse]
        );

        await refreshOfflineAcademicStats();

        setForm({ code: "", unit: "", grade: "" });

        toast.success("Course saved offline. Waiting to sync.");

        return;
      }

      // ONLINE: Keep the existing Supabase behavior.
      await addCourse(newCourse);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      await supabase.rpc("sync_carryovers", {
        p_user_id: session.user.id,
      });

      await refreshAcademicData({
        queryClient,
        semesterId,
        level,
      });

      setForm({ code: "", unit: "", grade: "" });

      toast.success("Course added successfully ✅");
    } catch (err) {
      toast.error(err?.message || "Failed to add course");
    } finally {
      setIsAdding(false);
    }
  };

  /* ───────────────────────── UPDATE COURSE (OPTIMISTIC) ───────────────────────── */
  const updateCourseHandler = async () => {
    const validationError = validateCourse(editForm);

    if (validationError) {
      showMessage(validationError);
      return;
    }

    const normalizedCode = editForm.code.trim().toUpperCase();

    const courseExists = courses.some(
      (course) =>
        course.id !== selectedCourse.id &&
        course.code.trim().toUpperCase() === normalizedCode
    );

    if (courseExists) {
      toast.error("Course already exists in this semester.");
      return;
    }

    try {
      setIsUpdating(true);

      // OFFLINE: Queue the update and update the local cache.
      if (!navigator.onLine) {
        const updatedCourse = await updateOfflineCourse(
          userId,
          selectedCourse.id,
          editForm
        );

        queryClient.setQueryData(
          ["courses", semesterId, userId],
          (oldCourses = []) =>
            oldCourses.map((course) =>
              course.id === selectedCourse.id
                ? { ...course, ...updatedCourse }
                : course
            )
        );

        await refreshOfflineAcademicStats();

        toast.success("Course updated offline. Waiting to sync.");

        setShowEditModal(false);
        setSelectedCourse(null);
        return;
      }

      // ONLINE: Existing Supabase behavior.
      await updateCourse(selectedCourse.id, editForm);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      await supabase.rpc("sync_carryovers", {
        p_user_id: session.user.id,
      });

      await refreshAcademicData({
        queryClient,
        semesterId,
        level,
      });

      toast.success("Course updated successfully ✅");

      setShowEditModal(false);
      setSelectedCourse(null);
    } catch (err) {
      toast.error(err?.message || "Failed to update course");
    } finally {
      setIsUpdating(false);
    }
  };

  /* ───────────────────────── DELETE COURSE (OPTIMISTIC) ───────────────────────── */
  const deleteCourseHandler = async (id) => {
    if (!id) {
      toast.error("Cannot delete this course because its ID is missing. Please refresh the page.");
      return;
    }

    if (isDeleting) return;

    setIsDeleting(true);

    try {
      // OFFLINE: Queue deletion and remove from local cache.
      if (!navigator.onLine) {
        await deleteOfflineCourse(userId, id);

        // Remove from the individual courses cache.
        queryClient.setQueryData(
          ["courses", semesterId, userId],
          (oldCourses = []) =>
            oldCourses.filter((course) => course.id !== id)
        );

        // Also remove it from the complete nested levels cache.
        queryClient.setQueryData(
          ["levels", userId],
          (oldData) => {
            if (!oldData?.levels) return oldData;

            return {
              ...oldData,
              levels: oldData.levels.map((level) => ({
                ...level,
                semesters: level.semesters?.map((semester) => ({
                  ...semester,
                  courses: (semester.courses || []).filter(
                    (course) => course.id !== id
                  ),
                })),
              })),
            };
          }
        );

        await refreshOfflineAcademicStats();

        toast.success("Course deleted offline. Waiting to sync.");
        return;
      }

      // ONLINE: Existing Supabase behavior.
      await deleteCourse(id);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      await supabase.rpc("sync_carryovers", {
        p_user_id: session.user.id,
      });

      await refreshAcademicData({
        queryClient,
        semesterId,
        level,
      });

      toast.success("Course deleted successfully ✅");
    } catch (err) {
      toast.error(err?.message || "Failed to delete course");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen 
      px-4 pt-8 md:pb-8
      md:pl-68 md:pr-6
      bg-linear-to-br 
      from-[#A5D1E1] via-[#199FB1] to-[#0D5C75]
      dark:from-[#0B1F2A] dark:via-[#0F3A47] dark:to-[#021A22] overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 fixed top-6 left-4 md:left-68 z-50 bg-white/20 dark:bg-white/5 backdrop-blur-md px-4 py-2 rounded-3xl">
        <button onClick={() => navigate(`/semester?level=${level}`)}>
          <FaArrowLeft className="text-white cursor-pointer hover:scale-110 transition-transform duration-300 ease-out hover:translate-x-0.5" />
        </button>
        <h1 className="text-white font-bold">
          {level} Level – {semester}
          {semester === 1 ? "st" : semester === 2 ? "nd" : semester === 3 ? "rd" : "th"} Semester
        </h1>
      </div>

      {/* Form */}
      {(!currentUser || isLoading) ? <CoursesSkeleton /> : (
        <div className="grid grid-cols-1 lg:items-start gap-6 pt-14 md:pt-15 px-3 pb-10 h-[calc(100vh-90px)] md:h-[calc(100vh-64px)] overflow-y-auto scrollbar-hide">
          
          <div className="bg-white/20 dark:bg-white/5 backdrop-blur-md p-5 sm:p-6 rounded-2xl space-y-4">
            <h2 className="text-white font-semibold text-lg">
              Add New Course
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {/* Course Code */}
              <div className="col-span-2 space-y-1">
                <label className="text-sm text-white/80">
                  Course Code
                </label>
                <input
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder="e.g. CSC301"
                  className="input w-full bg-white/30 dark:bg-white/10 text-white placeholder-white/70 rounded-xl px-4 py-3"
                />
              </div>

              {/* Units */}
              <div className="space-y-1">
                <label className="text-sm text-white/80">
                  Credit Units
                </label>
                <input
                  name="unit"
                  type="number"
                  value={form.unit}
                  onChange={handleChange}
                  placeholder="e.g. 3"
                  className="input w-full bg-white/30 dark:bg-white/10 text-white placeholder-white/70 rounded-xl px-4 py-3"
                />
              </div>

              {/* Grade */}
              <div className="space-y-1">
                <label className="text-sm text-white/80">
                  Grade
                </label>
                <select
                  name="grade"
                  value={form.grade}
                  onChange={handleChange}
                  className="input w-full bg-white/30 dark:bg-white/10 text-white rounded-xl px-4 py-3"
                >
                  <option value="" disabled>Select grade</option>
                  {Object.keys(GRADE_POINTS).map((g) => (
                    <option className="text-black" key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              disabled={isAdding || isDeleting}
              onClick={addCourseHandler}
              className="w-full bg-white/20 dark:bg-white/5 px-4 py-3 cursor-pointer rounded-xl text-white font-semibold hover:bg-white/30 dark:hover:bg-white/10 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isAdding ? "Adding..." : "Add Course"}
            </button>

            {message && (
              <p className="text-white text-sm text-center">{message}</p>
            )}
          </div>

          {/* Courses */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-white text-lg font-bold">
                Course List
              </h2>
              <span className="text-white/70 text-sm">
                {courses.length} Courses
              </span>
            </div>

            {courses.length === 0 ? (
              <div className="bg-white/20 dark:bg-white/5 backdrop-blur-md rounded-2xl p-8 text-center">
                <p className="text-white font-medium">
                  No courses added yet.
                </p>
                <p className="text-white/70 text-sm mt-1">
                  Add your first course using the form.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {courses.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white/20 dark:bg-white/5 backdrop-blur-md rounded-2xl p-4 space-y-4 border border-white/10"
                  >
                    {/* Course heading */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-white font-bold text-lg truncate">
                          {c.code}
                        </h3>

                        {c.is_carryover && (
                          <span className="text-xs text-yellow-300">
                            ↻ Carryover
                          </span>
                        )}
                      </div>

                      <span className={`shrink-0 px-3 py-1 rounded-full text-sm font-bold ${
                          c.grade === "A"
                            ? "bg-green-400/20 text-green-200"
                            : c.grade === "B"
                              ? "bg-emerald-400/20 text-emerald-200"
                              : c.grade === "C"
                                ? "bg-yellow-400/20 text-yellow-200"
                                : c.grade === "D"
                                  ? "bg-orange-400/20 text-orange-200"
                                  : c.grade === "E"
                                    ? "bg-rose-400/20 text-rose-200"
                                    : "bg-red-400/20 text-red-200"
                        }`}>
                        {c.grade}
                      </span>
                    </div>

                    {/* Course units */}
                    <div className="flex items-center justify-between border-t border-white/20 pt-3">
                      <span className="text-white/70 text-sm">
                        Credit Units
                      </span>
                      <span className="text-white font-semibold">
                        {c.unit} Units
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 border-t border-white/20 pt-3">
                      <button
                        type="button"
                        disabled={isDeleting || isAdding}
                        onClick={() => openEditModal(c)}
                        className="p-2 rounded-lg bg-white/10 text-white hover:bg-blue-400/30 transition disabled:opacity-50"
                        aria-label={`Edit ${c.code}`}
                      >
                        <FaEdit />
                      </button>

                      <button
                        type="button"
                        disabled={isDeleting || isAdding}
                        onClick={() => deleteCourseHandler(c.id)}
                        className="p-2 rounded-lg bg-white/10 text-white hover:bg-red-400/30 transition disabled:opacity-50"
                        aria-label={`Delete ${c.code}`}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
      <EditCourseModal
        open={showEditModal}
        form={editForm}
        loading={isUpdating}
        onChange={handleEditChange}
        onCancel={() => {
          setShowEditModal(false);
          setSelectedCourse(null);
          setEditForm({
            code: "",
            unit: "",
            grade: "",
          });
        }}
        onConfirm={updateCourseHandler}
      />
    </div>
  );
}
