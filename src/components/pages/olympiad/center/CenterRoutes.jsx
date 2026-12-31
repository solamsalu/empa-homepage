import React, { useCallback, useEffect, useState } from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";
import {
  Search,
  KeyRound,
  Copy,
  Check,
  UserPlus,
  ClipboardEdit,
  Building2,
} from "lucide-react";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import { getManifest, getYearOverview } from "../services/staticData";
import { apiRequest } from "../services/apiClient";
import CenterBulkUpload from "./CenterBulkUpload";
import CenterScoresPage from "./CenterScoresPage";

function CenterDashboard({ centers = [], activeYearId }) {
  const { user } = useAuth();
  const isSuper = user?.role === "super_admin";
  const [centerId, setCenterId] = useState(user?.centerId || 1);
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [students, setStudents] = useState([]);
  const [resetSlip, setResetSlip] = useState(null);
  const [copied, setCopied] = useState(false);
  const [addModal, setAddModal] = useState(false);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({
    total: 0,
    activatedCount: 0,
    pendingCount: 0,
    filteredTotal: 0,
    totalPages: 1,
  });
  const [singleForm, setSingleForm] = useState({
    first_name: "",
    father_name: "",
    grandfather_name: "",
    grade: "11",
    raw_school_name: "",
    gender: "unspecified",
    date_of_birth: "",
    phone: "",
    email: "",
  });
  const [err, setErr] = useState("");

  const myCenter = centers.find(
    (c) => Number(c.id) === Number(isSuper ? centerId : user?.centerId)
  );

  const loadStudents = useCallback(() => {
    const qs = new URLSearchParams({ limit: "50", page: String(page) });
    if (activeYearId) qs.set("yearId", String(activeYearId));
    if (isSuper) qs.set("centerId", String(centerId || 1));
    if (search.trim()) qs.set("search", search.trim());
    if (gradeFilter !== "all") qs.set("grade", gradeFilter);
    if (statusFilter !== "all") qs.set("accountStatus", statusFilter);

    apiRequest(`/center/students?${qs.toString()}`)
      .then((d) => {
        setStudents(d.rows || []);
        setMeta({
          total: d.total ?? d.rows?.length ?? 0,
          activatedCount: d.activatedCount ?? 0,
          pendingCount: d.pendingCount ?? 0,
          filteredTotal: d.filteredTotal ?? d.total ?? d.rows?.length ?? 0,
          totalPages: d.totalPages || 1,
        });
      })
      .catch((e) => setErr(e.message));
  }, [isSuper, centerId, search, activeYearId, page, gradeFilter, statusFilter]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const copySlip = async () => {
    if (!resetSlip) return;
    await navigator.clipboard?.writeText(
      `Exam ID: ${resetSlip.exam_id} | Activation Code: ${resetSlip.activation_code}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const reissueCode = async (student) => {
    if (
      !window.confirm(
        `Generate a new 8-character Activation Code for ${student.full_name} (${student.exam_id})? Any existing login session will be invalidated.`
      )
    )
      return;
    try {
      const slip = await apiRequest(
        `/center/students/${student.id}/reissue-code`,
        { method: "POST" }
      );
      setCopied(false);
      setResetSlip(slip);
      loadStudents();
    } catch (e) {
      setErr(e.message);
    }
  };

  const enrollSingle = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const slip = await apiRequest("/center/students", {
        method: "POST",
        body: {
          ...singleForm,
          olympiad_year_id: activeYearId,
          university_center_id: isSuper ? Number(centerId) : undefined,
          grade: Number(singleForm.grade),
        },
      });
      setAddModal(false);
      setSingleForm({
        first_name: "",
        father_name: "",
        grandfather_name: "",
        grade: "11",
        raw_school_name: "",
        gender: "unspecified",
        date_of_birth: "",
        phone: "",
        email: "",
      });
      setCopied(false);
      setResetSlip(slip);
      loadStudents();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[85vh] pb-16">
      <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white pt-10 pb-16 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-enmo-gold/20 text-amber-300 border border-amber-300/30 text-xs font-bold uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5" /> Regional Examination Administration
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              University Center Coordinator Portal
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Managing candidate enrollment, activation slips, and score grading for{" "}
              <strong className="text-white">
                {myCenter
                  ? `${myCenter.name} (${myCenter.code})`
                  : isSuper
                  ? "All Centers (Super Admin View)"
                  : `Center #${user?.centerId}`}
              </strong>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAddModal(true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-enmo-gold text-enmo-navy text-xs sm:text-sm font-extrabold shadow-lg hover:brightness-105 transition"
            >
              <UserPlus className="w-4 h-4" /> Enroll 1 Student
            </button>
            <Link
              to="/olympiad/center/scores"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold backdrop-blur-md transition"
            >
              <ClipboardEdit className="w-4 h-4" /> Enter / Edit Scores
            </Link>
            <Link
              to="/olympiad/center/bulk-upload"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-enmo-blue hover:bg-enmo-blue-hover text-white text-xs sm:text-sm font-bold shadow-md transition"
            >
              Bulk Upload (Excel/CSV)
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 -mt-8 space-y-6">
        {/* True Campus-Wide KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-md flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-enmo-blue flex items-center justify-center shrink-0">
              <UserPlus className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-500 block">
                Total Enrolled
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-enmo-navy enmo-num">
                {meta.total}
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-md flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Check className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-500 block">
                Accounts Activated
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-700 enmo-num">
                {meta.activatedCount}
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-md flex items-center gap-4 col-span-2 sm:col-span-1">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-500 block">
                Pending Activation
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-amber-700 enmo-num">
                {meta.pendingCount}
              </span>
            </div>
          </div>
        </div>

        {err && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold"
          >
            {err}
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          {isSuper && centers.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Campus:
              </span>
              <select
                className="min-h-[42px] rounded-xl border-slate-300 text-xs font-bold text-enmo-navy focus:border-enmo-blue focus:ring-enmo-blue"
                value={centerId}
                onChange={(e) => {
                  setCenterId(Number(e.target.value));
                  setPage(1);
                }}
              >
                {centers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by student name, Exam ID, or school…"
              className="w-full pl-10 pr-3 min-h-[42px] rounded-xl border-slate-300 text-xs focus:border-enmo-blue focus:ring-enmo-blue"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              className="min-h-[42px] rounded-xl border-slate-300 text-xs font-semibold text-slate-700"
              value={gradeFilter}
              onChange={(e) => {
                setGradeFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Grades</option>
              {[9, 10, 11, 12].map((g) => (
                <option key={g} value={String(g)}>
                  Grade {g}
                </option>
              ))}
            </select>

            <select
              className="min-h-[42px] rounded-xl border-slate-300 text-xs font-semibold text-slate-700"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Statuses</option>
              <option value="activated">Activated Only</option>
              <option value="pending">Pending Slip</option>
            </select>
          </div>
        </div>

        {/* Roster Table */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-enmo-navy font-bold text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-4">Official Exam ID</th>
                <th className="p-4">Student Full Name</th>
                <th className="p-4 text-center">Grade</th>
                <th className="p-4">Secondary School</th>
                <th className="p-4 text-center">Account Status</th>
                <th className="p-4 text-right pr-6">Slip Recovery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-slate-400">
                    No student registrations match this campus filter.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="p-4">
                      <span className="font-enmo-mono font-bold text-xs bg-slate-100 text-enmo-navy px-2.5 py-1 rounded-md border border-slate-200">
                        {s.exam_id}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-enmo-navy">
                      {s.full_name}
                    </td>
                    <td className="p-4 text-center enmo-num font-semibold text-slate-700">
                      Grade {s.grade}
                    </td>
                    <td className="p-4 text-slate-600 truncate max-w-xs">
                      {s.school_name}
                    </td>
                    <td className="p-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          s.is_activated
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {s.is_activated ? "Activated" : "Pending Slip"}
                      </span>
                    </td>
                    <td className="p-4 text-right pr-6">
                      <button
                        type="button"
                        onClick={() => reissueCode(s)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-enmo-blue bg-white text-xs font-bold text-enmo-navy hover:text-enmo-blue transition shadow-xs"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-amber-600" />{" "}
                        Re-Issue Slip
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            className="enmo-btn enmo-btn-ghost"
            disabled={page <= 1}
            onClick={() => {
              setPage((p) => p - 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            &larr; Previous
          </button>
          <span className="text-xs font-semibold text-enmo-muted enmo-num">
            Page {page} of {meta.totalPages} &middot; Total: {meta.filteredTotal} students
          </span>
          <button
            type="button"
            className="enmo-btn enmo-btn-ghost"
            disabled={page >= meta.totalPages}
            onClick={() => {
              setPage((p) => p + 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Next &rarr;
          </button>
        </div>
      </div>

      {/* Enroll 1 Student Modal */}
      {addModal && (
        <div
          className="enmo-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Enroll Single Student"
        >
          <form
            onSubmit={enrollSingle}
            className="enmo-card max-w-lg w-full space-y-4 shadow-2xl"
          >
            <div className="border-b border-slate-100 pb-2">
              <h3 className="font-bold text-lg text-enmo-navy">
                Enroll Single Student
              </h3>
              <p className="text-xs text-slate-500">
                Register one candidate and generate their unique Exam ID &amp;
                Activation Code immediately.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                <span>First Name *</span>
                <input
                  required
                  placeholder="e.g. Abebe"
                  className="w-full min-h-[42px] rounded-lg border-enmo-border text-sm"
                  value={singleForm.first_name}
                  onChange={(e) =>
                    setSingleForm({ ...singleForm, first_name: e.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                <span>Father's Name *</span>
                <input
                  required
                  placeholder="e.g. Bikila"
                  className="w-full min-h-[42px] rounded-lg border-enmo-border text-sm"
                  value={singleForm.father_name}
                  onChange={(e) =>
                    setSingleForm({ ...singleForm, father_name: e.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                <span>Grandfather's Name *</span>
                <input
                  required
                  placeholder="e.g. Tadesse"
                  className="w-full min-h-[42px] rounded-lg border-enmo-border text-sm"
                  value={singleForm.grandfather_name}
                  onChange={(e) =>
                    setSingleForm({
                      ...singleForm,
                      grandfather_name: e.target.value,
                    })
                  }
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                <span>Grade Level *</span>
                <select
                  className="w-full min-h-[42px] rounded-lg border-enmo-border text-sm"
                  value={singleForm.grade}
                  onChange={(e) =>
                    setSingleForm({ ...singleForm, grade: e.target.value })
                  }
                >
                  {[9, 10, 11, 12].map((g) => (
                    <option key={g} value={String(g)}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                <span>School Name *</span>
                <input
                  required
                  placeholder="e.g. Bole Secondary School"
                  className="w-full min-h-[42px] rounded-lg border-enmo-border text-sm"
                  value={singleForm.raw_school_name}
                  onChange={(e) =>
                    setSingleForm({
                      ...singleForm,
                      raw_school_name: e.target.value,
                    })
                  }
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                <span>Gender (Optional)</span>
                <select
                  className="w-full min-h-[42px] rounded-lg border-enmo-border text-sm"
                  value={singleForm.gender || "unspecified"}
                  onChange={(e) =>
                    setSingleForm({ ...singleForm, gender: e.target.value })
                  }
                >
                  <option value="unspecified">Select Gender…</option>
                  <option value="M">Male (M)</option>
                  <option value="F">Female (F)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                <span>Date of Birth (Optional)</span>
                <input
                  type="date"
                  className="w-full min-h-[42px] rounded-lg border-enmo-border text-sm"
                  value={singleForm.date_of_birth || ""}
                  onChange={(e) =>
                    setSingleForm({
                      ...singleForm,
                      date_of_birth: e.target.value,
                    })
                  }
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                <span>Phone (Optional)</span>
                <input
                  type="tel"
                  placeholder="0911223344"
                  className="w-full min-h-[42px] rounded-lg border-enmo-border text-sm"
                  value={singleForm.phone || ""}
                  onChange={(e) =>
                    setSingleForm({ ...singleForm, phone: e.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                <span>Email (Optional)</span>
                <input
                  type="email"
                  placeholder="student@school.et"
                  className="w-full min-h-[42px] rounded-lg border-enmo-border text-sm"
                  value={singleForm.email || ""}
                  onChange={(e) =>
                    setSingleForm({ ...singleForm, email: e.target.value })
                  }
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                className="enmo-btn enmo-btn-ghost text-xs"
                onClick={() => setAddModal(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="enmo-btn enmo-btn-primary text-xs font-bold"
              >
                Enroll &amp; Generate Slip
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Activation Slip Modal */}
      {resetSlip && (
        <div
          className="enmo-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Student Activation Slip"
        >
          <div className="enmo-card max-w-md w-full space-y-3 shadow-2xl">
            <h3 className="font-bold text-lg text-enmo-navy">
              Student Activation Slip
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Provide these credentials privately to{" "}
              <strong>{resetSlip.full_name}</strong> so they can set a password
              at{" "}
              <span className="font-enmo-mono font-bold text-enmo-navy">
                /olympiad/student/activate
              </span>
              .
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1 font-enmo-mono text-xs">
              <p className="text-slate-500">
                Official Exam ID:{" "}
                <strong className="text-enmo-navy text-sm font-bold">
                  {resetSlip.exam_id}
                </strong>
              </p>
              <p className="text-slate-500">
                Activation Code:{" "}
                <strong className="text-base text-enmo-blue tracking-widest font-black">
                  {resetSlip.activation_code}
                </strong>
              </p>
            </div>
            <div className="flex justify-end items-center gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                className={`enmo-btn text-xs font-bold ${
                  copied ? "enmo-btn-primary" : "enmo-btn-ghost"
                }`}
                onClick={copySlip}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 mr-1" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 mr-1" /> Copy
                  </>
                )}
              </button>
              <button
                type="button"
                className="enmo-btn enmo-btn-primary text-xs font-bold"
                onClick={() => setResetSlip(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CenterRoutes() {
  const { user } = useAuth();
  const [ctx, setCtx] = useState({
    year: new Date().getFullYear(),
    yearId: 1,
    centerId: null,
    centerCode: "AAU",
    centers: [],
    rounds: [],
  });

  useEffect(() => {
    (async () => {
      try {
        const m = await getManifest();
        const ov = m.activeYear
          ? await getYearOverview(m.activeYear, { bypassCache: true })
          : null;
        const centers = ov?.centers || [];
        const ctr =
          centers.find((c) => Number(c.id) === Number(user?.centerId)) ||
          centers[0];
        const rRes =
          user?.role === "super_admin"
            ? await apiRequest("/admin/rounds").catch(() => null)
            : null;
        setCtx({
          year: m.activeYear || new Date().getFullYear(),
          yearId: m.activeYearId || 1,
          centerId: user?.centerId || ctr?.id || 1,
          centerCode: ctr?.code || "AAU",
          centers,
          rounds: rRes?.rounds || ov?.rounds || [],
        });
      } catch (_) {}
    })();
  }, [user]);

  return (
    <ProtectedRoute roles={["center_admin", "super_admin"]}>
      <Routes>
        <Route
          path="dashboard"
          element={
            <CenterDashboard centers={ctx.centers} activeYearId={ctx.yearId} />
          }
        />
        <Route
          path="scores"
          element={
            <CenterScoresPage centers={ctx.centers} rounds={ctx.rounds} />
          }
        />
        <Route
          path="bulk-upload"
          element={
            <CenterBulkUpload
              activeYear={ctx.year}
              activeYearId={ctx.yearId}
              defaultCenterId={ctx.centerId}
              centerCode={ctx.centerCode}
              centers={ctx.centers}
              isSuperAdmin={user?.role === "super_admin"}
              rounds={ctx.rounds}
            />
          }
        />
        <Route
          path="*"
          element={<Navigate to="/olympiad/center/dashboard" replace />}
        />
      </Routes>
    </ProtectedRoute>
  );
}