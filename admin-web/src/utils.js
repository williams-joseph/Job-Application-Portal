export function calcAge(dob) {
  if (!dob) return "—";
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export function calcExpYears(experience) {
  if (!experience || experience.length === 0) return "—";
  
  const parseDate = (str) => {
    if (!str) return null;
    if (str.toLowerCase() === "present") return new Date();
    const months = { jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11 };
    const parts = str.trim().split(/[\s,]+/);
    if (parts.length >= 2) {
      const mon = months[parts[0].toLowerCase().slice(0,3)];
      const yr = parseInt(parts[parts.length - 1]);
      if (mon !== undefined && !isNaN(yr)) return new Date(yr, mon, 1);
    }
    const yr = parseInt(str);
    if (!isNaN(yr)) return new Date(yr, 0, 1);
    return null;
  };

  let totalMonths = 0;
  
  experience.forEach(exp => {
    const start = parseDate(exp.startDate);
    const end = parseDate(exp.endDate) || new Date();
    if (start && end && end >= start) {
      const diffMonths = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
      // Add 1 month to make it inclusive (e.g. Jan to Jan is 1 month)
      totalMonths += Math.max(1, diffMonths + 1);
    }
  });

  if (totalMonths === 0) return "—";

  const yrs = Math.floor(totalMonths / 12);
  const mos = totalMonths % 12;

  if (yrs > 0 && mos > 0) {
    return `${yrs}y ${mos}m`;
  } else if (yrs > 0) {
    return `${yrs}y`;
  } else {
    return `${mos}m`;
  }
}

export function formatExpStart(experience) {
  if (!experience || experience.length === 0) return "—";
  const parseYear = (str) => {
    if (!str) return Infinity;
    const yr = parseInt(str.match(/\d{4}/)?.[0]);
    return yr || Infinity;
  };
  let earliest = null;
  let earliestYear = Infinity;
  experience.forEach(exp => {
    const yr = parseYear(exp.startDate);
    if (yr < earliestYear) { earliestYear = yr; earliest = exp.startDate; }
  });
  return earliest || "—";
}

export function formatQualifications(education, qualifications) {
  const lines = [];
  (education || []).forEach(e => {
    if (e.level || e.field) {
      const parts = [e.level, e.field, e.institution].filter(Boolean).join(", ");
      lines.push(e.year ? `${parts} - ${e.year}` : parts);
    }
  });
  (qualifications || []).forEach(q => {
    if (q.title) {
      const parts = [q.title, q.centre].filter(Boolean).join(", ");
      lines.push(q.year ? `${parts} - ${q.year}` : parts);
    }
  });
  return lines.join("\n");
}

export function fullName(app) {
  return `${(app.family_name || app.familyName || "")?.toUpperCase()}, ${app.first_name || app.firstName || ""}`;
}

export function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toISOString().split("T")[0];
}

export function getDisplayPositionCode(code, ecowasType) {
  if (!code) return "";
  const isInternal = ecowasType === "INT" || ecowasType === "internal";
  if (isInternal) {
    if (code.endsWith("EXT")) {
      return code.slice(0, -3) + "INT";
    }
    if (code.includes("EXT")) {
      return code.replace("EXT", "INT");
    }
  }
  return code;
}

export async function exportToExcel(position, applications, positions = []) {
  const XLSX = await import("xlsx");
  const rows = applications.map((app, i) => {
    let rawCode = position.code;
    if (rawCode === "all" || rawCode === "ALL" || !rawCode) {
      const codes = (app.position_ids || [])
        .map(pid => positions.find(p => p.id === pid)?.code || "")
        .filter(Boolean);
      rawCode = codes.join(", ");
    }
    const finalCode = (rawCode || "")
      .split(", ")
      .map(c => getDisplayPositionCode(c, app.ecowas_type || app.ecowasType))
      .join(", ");

    return {
      "S/N": i + 1,
      "NAME": fullName(app),
      "POSITION CODE": finalCode,
      "GENDER": app.gender || "—",
      "INT/EXT": app.ecowas_type || app.ecowasType || "—",
      "DOB": app.dob ? formatDate(app.dob) : "—",
      "AGE": calcAge(app.dob),
      "NATIONALITY": app.nationality || "—",
      "EMAIL": app.email || "—",
      "PHONE": app.mobile || "—",
      "EXP START (YEAR)": formatExpStart(app.experience),
      "EXPERIENCE": calcExpYears(app.experience),
      "QUALIFICATIONS": formatQualifications(app.education, app.qualifications),
    };
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = [
    { wch: 5 }, { wch: 28 }, { wch: 16 }, { wch: 8 }, { wch: 8 },
    { wch: 12 }, { wch: 5 }, { wch: 16 }, { wch: 28 }, { wch: 18 },
    { wch: 18 }, { wch: 18 }, { wch: 50 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, position.code.slice(0, 31));
  XLSX.writeFile(wb, `${position.code}_Applications.xlsx`);
}
