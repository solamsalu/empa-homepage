import React, { useEffect, useState } from "react";
import { apiRequest } from "../services/apiClient";
import usePageMeta from "../hooks/usePageMeta";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const CHUNK_SIZE = 500;
const safeCsvCell = (v) => {
  const s = String(v ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${neutralized.replace(/"/g, '""')}"`;
};

function downloadCsv(filename, rows, columns) {
  const lines = [
    columns.join(","),
    ...rows.map((r) => columns.map((c) => safeCsvCell(r[c])).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function CenterBulkUpload({
  activeYear,
  activeYearId,
  defaultCenterId,
  centerCode,
  centers = [],
  isSuperAdmin = false,
  rounds = [],
}) {
  usePageMeta({ title: "Bulk Upload Workspace", noindex: true });
  const [selectedCenterId, setSelectedCenterId] = useState(
    defaultCenterId || "",
  );
  const [mode, setMode] = useState("students");
  const [roundId, setRoundId] = useState("");
  const [parsing, setParsing] = useState(false);
  const [validRows, setValidRows] = useState([]);
  const [errorRows, setErrorRows] = useState([]);
  const [progress, setProgress] = useState(null);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    if (defaultCenterId && !selectedCenterId)
      setSelectedCenterId(String(defaultCenterId));
  }, [defaultCenterId, selectedCenterId]);

  const activeRound = rounds.find((r) => String(r.id) === String(roundId));
  const activeCenter = centers.find(
    (c) => String(c.id) === String(selectedCenterId),
  );
  const displayCode = activeCenter?.code || centerCode;

  // Modern Multi-Sheet Excel (.xlsx) Template Generator (lazy-loads SheetJS)
  const downloadExcelTemplate = async () => {
    setUploadError("");
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.utils.book_new();

      // Read active year & center directly from live database context
      const currentYear = activeYear || new Date().getFullYear();
      const centerName =
        activeCenter?.name || displayCode || "University Center";

      if (mode === "students") {
        // =========================================================================
        // 1. OFFICIAL STUDENT ENROLLMENT MASTER SHEET
        // =========================================================================
        const titleRow1 = [
          "",
          "",
          "",
          `Ethiopian National Mathematics Olympiad ${currentYear} – Candidate Registration Form`,
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
        ];
        const titleRow2 = [
          "",
          "",
          "",
          `Name of the Center/Coordinating/ University: ${centerName}`,
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
        ];
        const titleRow3 = [
          "",
          "",
          "",
          "Name Of Focal Person: _________________________",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
        ];

        const headerRow = [
          "SN.",
          "First name",
          "Middle name",
          "Last name",
          "Date of birth (Day, Month, Year) in E.C.",
          "Gender",
          "Grade Level",
          "Name of School",
          "Region",
          "Zone",
          "City/Town",
          "Mobile No.",
          "Email",
        ];

        const sampleRows = [
          [
            1,
            "Abebe",
            "Bikila",
            "Tadesse",
            "12/05/2000",
            "M",
            11,
            "Bole Secondary School",
            "Addis Ababa",
            "Bole",
            "Addis Ababa",
            "'0911223344",
            "abebe@school.et",
          ],
          [
            2,
            "Tirunesh",
            "Dibaba",
            "Kenene",
            "18/02/2001",
            "F",
            10,
            "Arsho Preparatory School",
            "Oromia",
            "Arsi",
            "Bekoji",
            "'0922334455",
            "",
          ],
        ];

        const blankRows = [];
        for (let i = 3; i <= 35; i++) {
          blankRows.push([i, "", "", "", "", "", "", "", "", "", "", "", ""]);
        }

        const wsData = XLSX.utils.aoa_to_sheet([
          titleRow1,
          titleRow2,
          titleRow3,
          headerRow,
          ...sampleRows,
          ...blankRows,
        ]);
        wsData["!cols"] = [
          { wch: 6 },
          { wch: 16 },
          { wch: 16 },
          { wch: 16 },
          { wch: 30 },
          { wch: 10 },
          { wch: 12 },
          { wch: 28 },
          { wch: 16 },
          { wch: 16 },
          { wch: 16 },
          { wch: 16 },
          { wch: 24 },
        ];

        XLSX.utils.book_append_sheet(wb, wsData, "Registration_Form");
        XLSX.writeFile(
          wb,
          `ENMO_${currentYear}_${displayCode || "CENTER"}_Registration_Form.xlsx`,
        );
      } else {
        // =========================================================================
        // 2. OFFICIAL MINISTRY REPORT & TWO-WAY BULK SCORE MASTER SHEET
        // =========================================================================
        if (!roundId) {
          setUploadError(
            "Please select a Target Round first to generate its official score sheet.",
          );
          return;
        }

        const selectedRoundNumber = activeRound?.round_number || 1;
        const selectedRoundName =
          activeRound?.name || `Round ${selectedRoundNumber}`;
        const maxScore = Number(activeRound?.max_score || 100);

        // Fetch all eligible students for this round & center from database
        const qs = new URLSearchParams({
          roundId: String(roundId),
          centerId: String(selectedCenterId || defaultCenterId || ""),
          export: "1",
        });
        const res = await apiRequest(`/center/scores?${qs.toString()}`);
        const roster = res.rows || [];

        // Official Top Ministry & EMPA Header Rows (Rows 1–3)
        const titleRow1 = [
          "",
          "",
          "",
          `Ethiopian National Mathematics Olympiad ${currentYear} – Round ${selectedRoundNumber} (${selectedRoundName}) Official Roster & Score Sheet`,
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
        ];
        const titleRow2 = [
          "",
          "",
          "",
          `Name of the Center/Coordinating/ University: ${centerName}`,
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
        ];
        const titleRow3 = [
          "",
          "",
          "",
          `Name Of Focal Person: _________________________  |  Total Candidates: ${roster.length}  |  Max Score: ${maxScore}`,
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
        ];

        // The Official Combined 16 Column Headers
        const headerRow = [
          "SN.",
          "Exam ID",
          "First name",
          "Middle name",
          "Last name",
          "Date of birth (Day, Month, Year) in E.C.",
          "Gender",
          "Grade Level",
          "Name of School",
          "Region",
          "Zone",
          "City/Town",
          "Mobile No.",
          "Email",
          "Score",
          "Attendance",
        ];

        // Pre-fill from database for all eligible students
        const bodyRows =
          roster.length > 0
            ? roster.map((s, idx) => [
                idx + 1,
                s.exam_id,
                s.first_name || "",
                s.father_name || "",
                s.grandfather_name || "",
                s.date_of_birth || "",
                s.gender || "unspecified",
                s.grade,
                s.school_name || "",
                s.region || "",
                s.zone_or_city || "",
                s.zone_or_city || "",
                s.phone ? `'${s.phone}` : "",
                s.email || "",
                s.raw_score ?? "",
                s.attendance_status || "present",
              ])
            : [
                [
                  1,
                  `ENMO-${currentYear}-${displayCode || "AAU"}-00001`,
                  "Abebe",
                  "Bikila",
                  "Tadesse",
                  "12/05/2000",
                  "M",
                  11,
                  "Bole Secondary School",
                  "Addis Ababa",
                  "Bole",
                  "Addis Ababa",
                  "'0911223344",
                  "abebe@school.et",
                  "",
                  "present",
                ],
              ];

        const allRows = [
          titleRow1,
          titleRow2,
          titleRow3,
          headerRow,
          ...bodyRows,
        ];
        const wsData = XLSX.utils.aoa_to_sheet(allRows);

        wsData["!cols"] = [
          { wch: 6 }, // SN.
          { wch: 24 }, // Exam ID
          { wch: 15 }, // First name
          { wch: 15 }, // Middle name
          { wch: 15 }, // Last name
          { wch: 28 }, // Date of birth
          { wch: 10 }, // Gender
          { wch: 12 }, // Grade Level
          { wch: 28 }, // Name of School
          { wch: 16 }, // Region
          { wch: 16 }, // Zone
          { wch: 16 }, // City/Town
          { wch: 16 }, // Mobile No.
          { wch: 24 }, // Email
          { wch: 14 }, // Score
          { wch: 16 }, // Attendance
        ];

        XLSX.utils.book_append_sheet(
          wb,
          wsData,
          `Round_${selectedRoundNumber}_Roster`,
        );

        // Printable Instructions Sheet
        const guideRows = [
          ["TWO-WAY USAGE INSTRUCTIONS:"],
          [""],
          ["FOR OFFICIAL MINISTRY & INSTITUTIONAL REPORTING:"],
          [
            "1. This sheet contains the complete official candidate roster formatted to national standards.",
          ],
          [
            '2. To print or submit as an un-scored roster, simply hide or leave the "Score" column blank.',
          ],
          [""],
          ["FOR BULK SCORE UPLOADING:"],
          [
            `1. Enter student points directly in the "Score" column (Between 0.00 and ${maxScore}.00).`,
          ],
          ['2. Do NOT modify the "Exam ID" column.'],
          [
            '3. If a student was absent or disqualified, update the "Attendance" column accordingly (present / absent / disqualified).',
          ],
          [
            "4. For Round 2, 3, 4+: This sheet automatically includes ONLY candidates who qualified from previous round cutoffs.",
          ],
          [
            "5. Save this Excel file and drag-and-drop it into the Bulk Upload Workspace to commit all scores instantly.",
          ],
        ];
        const wsGuide = XLSX.utils.aoa_to_sheet(guideRows);
        wsGuide["!cols"] = [{ wch: 80 }];
        XLSX.utils.book_append_sheet(wb, wsGuide, "Instructions");

        XLSX.writeFile(
          wb,
          `ENMO_${currentYear}_${displayCode || "CENTER"}_Round_${selectedRoundNumber}_Official_Roster.xlsx`,
        );
      }
    } catch (err) {
      setUploadError(err.message || "Could not generate official Excel sheet.");
    }
  };

  // const downloadExcelTemplate = async () => {
  //   setUploadError('');
  //   try {
  //     const XLSX = await import('xlsx');
  //     const wb = XLSX.utils.book_new();

  //     if (mode === 'students') {
  //       const dataRows = [
  //         ['first_name', 'father_name', 'grandfather_name', 'grade', 'raw_school_name', 'gender', 'date_of_birth', 'phone', 'email'],
  //         ['Abebe', 'Bikila', 'Tadesse', 11, 'Bole Secondary School', 'M', '2008-05-12', '0911223344', 'abebe@school.et'],
  //         ['Tirunesh', 'Dibaba', 'Kenene', 10, 'Arsho Preparatory School', 'F', '2009-02-18', '0922334455', ''],
  //       ];
  //       const wsData = XLSX.utils.aoa_to_sheet(dataRows);
  //       wsData['!cols'] = [
  //         { wch: 16 }, { wch: 16 }, { wch: 18 }, { wch: 8 },
  //         { wch: 30 }, { wch: 9 }, { wch: 15 }, { wch: 15 }, { wch: 24 },
  //       ];
  //       // Force phone & date cells as text so Excel keeps leading zeros and YYYY-MM-DD
  //       ['G2', 'G3', 'H2', 'H3'].forEach((ref) => { if (wsData[ref]) wsData[ref].t = 's'; });
  //       XLSX.utils.book_append_sheet(wb, wsData, 'Student_Data');

  //       const guideRows = [
  //         ['EMPA — Ethiopian National Mathematics Olympiad (ENMO)', 'Official Student Enrollment Template'],
  //         [],
  //         ['Column Header', 'Required?', 'Allowed Values / Format', 'Example'],
  //         ['first_name', 'REQUIRED', 'Student given name (no blank spaces)', 'Abebe'],
  //         ['father_name', 'REQUIRED', "Father's name", 'Bikila'],
  //         ['grandfather_name', 'REQUIRED', "Grandfather's name", 'Tadesse'],
  //         ['grade', 'REQUIRED', 'Whole number: 9, 10, 11, or 12', '11'],
  //         ['raw_school_name', 'REQUIRED', 'Full official high school name', 'Bole Secondary School'],
  //         ['gender', 'Optional', 'M (Male) or F (Female)', 'M'],
  //         ['date_of_birth', 'Optional', 'Text format YYYY-MM-DD', '2008-05-12'],
  //         ['phone', 'Optional', 'Student or parent phone (text, keeps 0)', '0911223344'],
  //         ['email', 'Optional', 'Valid email address if available', 'abebe@school.et'],
  //         [],
  //         ['IMPORTANT NOTES:'],
  //         ['1. Replace the 2 sample rows on the "Student_Data" sheet with real students before uploading.'],
  //         ['2. Do NOT rename or reorder the Row 1 column headers on "Student_Data".'],
  //         ['3. Do NOT add password or center columns — the system assigns your university center and generates secure 8-character Activation Codes automatically.'],
  //         ['4. After uploading, download the Activation Slips CSV and distribute privately. Delete the CSV from shared computers afterward.'],
  //       ];
  //       const wsGuide = XLSX.utils.aoa_to_sheet(guideRows);
  //       wsGuide['!cols'] = [{ wch: 22 }, { wch: 12 }, { wch: 46 }, { wch: 26 }];
  //       XLSX.utils.book_append_sheet(wb, wsGuide, 'Instructions');

  //       XLSX.writeFile(wb, `ENMO_${displayCode || 'CENTER'}_Student_Enrollment_Template.xlsx`);
  //     } else {
  //       if (!roundId) {
  //         setUploadError('Please select a Target Round first to download its pre-filled student list.');
  //         return;
  //       }
  //       const qs = new URLSearchParams({
  //         roundId: String(roundId),
  //         centerId: String(selectedCenterId || ''),
  //         export: '1',
  //       });
  //       const res = await apiRequest(`/center/scores?${qs.toString()}`);
  //       const roster = res.rows || [];

  //       const header = ['exam_id', 'full_name', 'grade', 'school_name', 'raw_score', 'attendance_status'];
  //       const bodyRows = roster.length
  //         ? roster.map((s) => [
  //             s.exam_id,
  //             s.full_name,
  //             s.grade,
  //             s.school_name || '',
  //             s.raw_score ?? '',
  //             s.attendance_status || 'present',
  //           ])
  //         : [[`ENMO-2026-${displayCode || 'AAU'}-00001`, 'Sample Student (No eligible rows yet)', 11, 'Sample School', '', 'present']];

  //       const wsData = XLSX.utils.aoa_to_sheet([header, ...bodyRows]);
  //       wsData['!cols'] = [{ wch: 24 }, { wch: 30 }, { wch: 8 }, { wch: 28 }, { wch: 14 }, { wch: 18 }];
  //       XLSX.utils.book_append_sheet(wb, wsData, 'Round_Scores');

  //       const guideRows = [
  //         ['EMPA — Ethiopian National Mathematics Olympiad (ENMO)', `Pre-Filled Round ${activeRound?.round_number || ''} Score Sheet`],
  //         ['University Center:', displayCode || 'CENTER', 'Eligible Students:', roster.length],
  //         [],
  //         ['INSTRUCTIONS:'],
  //         ['1. Only edit the "raw_score" and "attendance_status" columns. Do NOT edit "exam_id".'],
  //         [`2. Enter numeric scores between 0 and ${activeRound?.max_score || 100}. Leave "raw_score" blank if absent or disqualified.`],
  //         ['3. Allowed "attendance_status" values: present | absent | disqualified.'],
  //         ['4. For Round 2+, this sheet ONLY includes students who qualified from the previous round.'],
  //         ['5. Save this .xlsx file and upload it back on the Bulk Upload Workspace page!'],
  //       ];
  //       const wsGuide = XLSX.utils.aoa_to_sheet(guideRows);
  //       wsGuide['!cols'] = [{ wch: 24 }, { wch: 48 }, { wch: 20 }, { wch: 14 }];
  //       XLSX.utils.book_append_sheet(wb, wsGuide, 'Instructions');

  //       XLSX.writeFile(wb, `ENMO_${displayCode || 'CENTER'}_R${activeRound?.round_number || ''}_PreFilled_Scores.xlsx`);
  //     }
  //   } catch (err) {
  //     setUploadError(err.message || 'Could not generate Excel template.');
  //   }
  // };
  // const downloadProfessionalTemplate = () => {
  //   const csvContent =
  //     mode === 'students'
  //       ? 'first_name,father_name,grandfather_name,grade,raw_school_name,gender,date_of_birth,phone,email\n' +
  //         'Abebe,Bikila,Tadesse,11,Bole Secondary School,M,2008-05-12,0911223344,abebe@school.et\n' +
  //         'Tirunesh,Dibaba,Kenene,10,Arsho Preparatory School,F,2009-02-18,0922334455,\n'
  //       : 'exam_id,raw_score,attendance_status\n' +
  //         'ENMO-2025-BDU-00001,92.50,present\n' +
  //         'ENMO-2025-BDU-00002,,absent\n';
  //   const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  //   const url = URL.createObjectURL(blob);
  //   const a = document.createElement('a');
  //   a.href = url;
  //   a.download = mode === 'students' ? 'enmo-student-enrollment-template.csv' : 'enmo-round-scores-template.csv';
  //   a.click();
  //   URL.revokeObjectURL(url);
  // };

  const validateStudentRow = (row, idx) => {
    if (
      !String(row.first_name || "").trim() ||
      !String(row.father_name || "").trim() ||
      !String(row.grandfather_name || "").trim()
    ) {
      return `Row ${idx}: first_name, father_name, and grandfather_name are all required.`;
    }
    const g = Number(row.grade);
    if (!Number.isInteger(g) || g < 9 || g > 12)
      return `Row ${idx}: grade "${row.grade}" must be 9–12.`;
    if (!String(row.raw_school_name || "").trim())
      return `Row ${idx}: raw_school_name cannot be blank.`;
    return null;
  };

  const validateScoreRow = (row, idx, seen, maxScore) => {
    const examId = String(row.exam_id || "")
      .trim()
      .toUpperCase();
    const att = String(row.attendance_status || "present")
      .trim()
      .toLowerCase();
    if (!examId) return `Row ${idx}: exam_id is required.`;
    if (seen.has(examId))
      return `Row ${idx}: Duplicate exam_id "${examId}" on Row ${seen.get(examId)}.`;
    seen.set(examId, idx);
    if (!["present", "absent", "disqualified"].includes(att))
      return `Row ${idx}: Invalid attendance_status "${att}".`;
    if (att === "present") {
      const sc = Number(row.raw_score);
      if (
        row.raw_score === "" ||
        row.raw_score == null ||
        Number.isNaN(sc) ||
        sc < 0 ||
        sc > maxScore
      ) {
        return `Row ${idx}: raw_score must be between 0 and ${maxScore}.`;
      }
    }
    return null;
  };

  // const handleFile = async (e) => {
  //   const file = e.target.files?.[0];
  //   if (!file) return;
  //   setParsing(true);
  //   setProgress(null);
  //   setUploadError("");
  //   try {
  //     const XLSX = await import("xlsx");
  //     const buf = await file.arrayBuffer();
  //     const wb = XLSX.read(buf, { type: "array" });

  //     // Automatically scan ALL sheets (handles multi-sheet .xlsx AND single-sheet .csv)
  //     const targetKey = mode === "students" ? "first_name" : "exam_id";
  //     let matrix = [];
  //     let headerIdx = -1;
  //     for (const sName of wb.SheetNames) {
  //       const candidate = XLSX.utils.sheet_to_json(wb.Sheets[sName], {
  //         header: 1,
  //         defval: "",
  //       });
  //       const idx = candidate.findIndex((r) =>
  //         r.some((cell) => String(cell).trim().toLowerCase() === targetKey),
  //       );
  //       if (idx !== -1) {
  //         matrix = candidate;
  //         headerIdx = idx;
  //         break;
  //       }
  //     }

  //     if (headerIdx === -1) {
  //       setValidRows([]);
  //       setErrorRows([]);
  //       setUploadError(
  //         `Could not find required column "${targetKey}" in the uploaded file.`,
  //       );
  //       return;
  //     }

  //     const headers = matrix[headerIdx].map((h) =>
  //       String(h).trim().toLowerCase(),
  //     );
  //     const raw = matrix
  //       .slice(headerIdx + 1)
  //       .filter((r) => r.some((cell) => String(cell).trim() !== ""))
  //       .map((r, offset) => {
  //         const obj = { __excelRow: headerIdx + offset + 2 };
  //         headers.forEach((h, colIdx) => {
  //           if (h) obj[h] = r[colIdx] ?? "";
  //         });
  //         return obj;
  //       });

  //     const seen = new Map(),
  //       ok = [],
  //       bad = [];
  //     raw.forEach((row) => {
  //       const rowNum = row.__excelRow;
  //       const err =
  //         mode === "students"
  //           ? validateStudentRow(row, rowNum)
  //           : validateScoreRow(
  //               row,
  //               rowNum,
  //               seen,
  //               Number(activeRound?.max_score || 100),
  //             );
  //       if (err) bad.push({ row_number: rowNum, error: err, ...row });
  //       else ok.push({ ...row, row_number: rowNum });
  //     });
  //     setValidRows(ok);
  //     setErrorRows(bad);
  //   } catch (_) {
  //     setValidRows([]);
  //     setErrorRows([]);
  //     setUploadError(
  //       "Could not read that file. Please upload a valid .xlsx or .csv template.",
  //     );
  //   } finally {
  //     setParsing(false);
  //   }
  // };
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    setProgress(null);
    setUploadError("");
    try {
      const XLSX = await import("xlsx");
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });

      // Automatically scan all sheets to find the real header row (skips top Ministry metadata rows!)
      const targetMatches = mode === "students" 
        ? ["first_name", "first name", "firstname"] 
        : ["exam_id", "exam id", "examid"];

      let matrix = [];
      let headerIdx = -1;
      for (const sName of wb.SheetNames) {
        const candidate = XLSX.utils.sheet_to_json(wb.Sheets[sName], {
          header: 1,
          defval: "",
        });
        const idx = candidate.findIndex((r) =>
          r.some((cell) => targetMatches.includes(String(cell).trim().toLowerCase()))
        );
        if (idx !== -1) {
          matrix = candidate;
          headerIdx = idx;
          break;
        }
      }

      if (headerIdx === -1) {
        setValidRows([]);
        setErrorRows([]);
        setUploadError(
          mode === "students" 
            ? 'Could not find required column "First name" in the uploaded file.'
            : 'Could not find required column "Exam ID" in the uploaded file.'
        );
        return;
      }

      // Read raw column headers and clean them up
      const headers = matrix[headerIdx].map((h) =>
        String(h).trim().toLowerCase()
      );

      const raw = matrix
        .slice(headerIdx + 1)
        .filter((r) => r.some((cell) => String(cell).trim() !== ""))
        .map((r, offset) => {
          const obj = { __excelRow: headerIdx + offset + 2 };
          headers.forEach((h, colIdx) => {
            if (h) obj[h] = r[colIdx] ?? "";
          });
          return obj;
        });

      const seen = new Map(),
        ok = [],
        bad = [];

      raw.forEach((row) => {
        const rowNum = row.__excelRow;

        let normalizedRow;
        if (mode === "students") {
          // Normalize student registration headers
          normalizedRow = {
            ...row,
            first_name: row.first_name || row["first name"] || row.firstname || "",
            father_name: row.father_name || row["middle name"] || row.middlename || "",
            grandfather_name: row.grandfather_name || row["last name"] || row.lastname || "",
            grade: row.grade || row["grade level"] || row.gradelevel || "",
            raw_school_name: row.raw_school_name || row["name of school"] || row.nameofschool || row.school || "",
            gender: row.gender || row.sex || "unspecified",
            date_of_birth: row.date_of_birth || row["date of birth (day, month, year) in e.c."] || row.dob || "",
            phone: row.phone || row["mobile no."] || row["mobile no"] || row.mobileno || "",
            email: row.email || "",
          };

          // Skip empty numbered rows (e.g. blank rows 3 to 35 in official template)
          if (!normalizedRow.first_name && !normalizedRow.father_name && !normalizedRow.raw_school_name) {
            return;
          }
        } else {
          // Normalize score upload headers (supports both official "Score"/"Attendance" and "raw_score"/"attendance_status")
          const scoreVal = row.score !== undefined && row.score !== ""
            ? row.score
            : (row.raw_score !== undefined && row.raw_score !== "" ? row.raw_score : "");

          const attendanceVal = (row.attendance || row.attendance_status || "present")
            .toString()
            .trim()
            .toLowerCase();

          normalizedRow = {
            ...row,
            exam_id: (row["exam id"] || row.exam_id || row.examid || "").toString().trim().toUpperCase(),
            raw_score: scoreVal,
            attendance_status: attendanceVal || "present",
          };

          // Skip completely blank rows
          if (!normalizedRow.exam_id) {
            return;
          }
        }

        const err =
          mode === "students"
            ? validateStudentRow(normalizedRow, rowNum)
            : validateScoreRow(
                normalizedRow,
                rowNum,
                seen,
                Number(activeRound?.max_score || 100)
              );

        if (err) bad.push({ row_number: rowNum, error: err, ...normalizedRow });
        else ok.push({ ...normalizedRow, row_number: rowNum });
      });

      setValidRows(ok);
      setErrorRows(bad);
    } catch (_) {
      setValidRows([]);
      setErrorRows([]);
      setUploadError(
        "Could not read that file. Please upload a valid .xlsx or .csv template."
      );
    } finally {
      setParsing(false);
    }
  };

  const uploadChunks = async () => {
    setUploadError("");
    const endpoint =
      mode === "students"
        ? "/center/bulk/students/chunk"
        : "/center/bulk/scores/chunk";
    let committed = 0,
      serverErrors = [],
      slips = [],
      jobId = null;
    try {
      for (let i = 0; i < validRows.length; i += CHUNK_SIZE) {
        const chunk = validRows.slice(i, i + CHUNK_SIZE);
        setProgress({
          done: i,
          total: validRows.length,
          committed,
          serverErrors,
          slips,
          running: true,
        });
        const res = await apiRequest(endpoint, {
          method: "POST",
          body: {
            job_id: jobId,
            olympiad_year_id: activeYearId,
            university_center_id: selectedCenterId
              ? Number(selectedCenterId)
              : undefined,
            round_id: mode === "scores" ? Number(roundId) : undefined,
            rows: chunk,
          },
        });
        jobId = res.job_id || jobId;
        committed += res.committed || 0;
        if (res.errors?.length) serverErrors = serverErrors.concat(res.errors);
        if (res.activation_slips?.length)
          slips = slips.concat(res.activation_slips);
      }
      setProgress({
        done: validRows.length,
        total: validRows.length,
        committed,
        serverErrors,
        slips,
        running: false,
      });
    } catch (err) {
      setProgress((p) => (p ? { ...p, running: false } : null));
      setUploadError(err.message || "Upload failed.");
    }
  };

  return (
    <div className="enmo-container enmo-section space-y-5">
      {/* ======================================================== */}
      {/* EXACT PLACE FOR THE BACK BUTTON: */}
      {/* ======================================================== */}
      <div>
        <Link
          to="/olympiad/center/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-enmo-blue hover:underline font-bold transition mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Center Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-enmo-navy">
          Bulk Upload Workspace
        </h1>
        <p>
          Managing data for <strong>{displayCode}</strong>. Files parse safely
          in your browser and commit in {CHUNK_SIZE}-row batches.
        </p>
      </div>

      {uploadError && (
        <div role="alert" className="enmo-banner enmo-banner-red">
          {uploadError}
        </div>
      )}

      <div className="bg-white border border-enmo-border rounded-xl p-4 flex flex-wrap gap-3 items-end">
        {isSuperAdmin && (
          <label className="flex flex-col gap-1 text-sm font-semibold flex-1 min-w-[200px]">
            <span>Target University Center</span>
            <select
              className="min-h-[44px] rounded-lg border-enmo-border"
              value={selectedCenterId}
              onChange={(e) => setSelectedCenterId(e.target.value)}
            >
              {centers.map((c) => (
                <option key={c.code} value={String(c.id)}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="flex flex-col gap-1 text-sm font-semibold flex-1 min-w-[180px]">
          <span>Upload Type</span>
          <select
            className="min-h-[44px] rounded-lg border-enmo-border"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setValidRows([]);
              setErrorRows([]);
            }}
          >
            <option value="students">Student Enrollment</option>
            <option value="scores">Round Scores</option>
          </select>
        </label>

        {mode === "scores" && (
          <label className="flex flex-col gap-1 text-sm font-semibold flex-1 min-w-[200px]">
            <span>Target Round (must be scoring_open)</span>
            <select
              className="min-h-[44px] rounded-lg border-enmo-border"
              value={roundId}
              onChange={(e) => setRoundId(e.target.value)}
            >
              <option value="">Select round…</option>
              {rounds.map((r) => (
                <option
                  key={r.id}
                  value={r.id}
                  disabled={r.status !== "scoring_open"}
                >
                  Round {r.round_number}: {r.name} ({r.status})
                </option>
              ))}
            </select>
          </label>
        )}

        <button
          type="button"
          className="enmo-btn enmo-btn-ghost"
          onClick={downloadExcelTemplate}
        >
          Download Excel Template (.xlsx)
        </button>
      </div>

      <div className="enmo-card space-y-4">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          <span>
            {parsing
              ? "Loading spreadsheet reader…"
              : "Select .csv or .xlsx file"}
          </span>
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFile}
            disabled={parsing || (mode === "scores" && !roundId)}
          />
        </label>

        {(validRows.length > 0 || errorRows.length > 0) && (
          <div className="flex flex-wrap gap-2 items-center">
            <span className="enmo-pill enmo-pill-qualified enmo-num">
              Ready: {validRows.length}
            </span>
            <span className="enmo-pill enmo-medal-bronze enmo-num">
              Errors: {errorRows.length}
            </span>
            {errorRows.length > 0 && (
              <button
                className="enmo-btn enmo-btn-ghost"
                onClick={() =>
                  downloadCsv("upload-errors.csv", errorRows, [
                    "row_number",
                    "error",
                  ])
                }
              >
                Download Error CSV
              </button>
            )}
            <button
              className="enmo-btn enmo-btn-primary"
              disabled={!validRows.length || progress?.running}
              onClick={uploadChunks}
            >
              {progress?.running
                ? `Saving ${progress.done}/${progress.total}…`
                : `Upload ${validRows.length} Valid Rows`}
            </button>
          </div>
        )}

        {progress && !progress.running && (
          <div className="enmo-banner enmo-banner-teal">
            <p className="enmo-num">
              Finished: {progress.committed} committed,{" "}
              {progress.serverErrors.length} server-rejected.
            </p>
            {progress.slips.length > 0 && (
              <button
                className="enmo-btn enmo-btn-gold w-fit"
                onClick={() =>
                  downloadCsv(
                    `${displayCode}-activation-slips.csv`,
                    progress.slips,
                    ["exam_id", "full_name", "activation_code"],
                  )
                }
              >
                Download Activation Slips CSV
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
