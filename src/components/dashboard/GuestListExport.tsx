import { FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ExportGuest {
  guestName: string;
  rsvpStatus: string;
  menuChoice?: string | null;
  allergies?: string | null;
  dietaryRestrictions?: string[] | string | null;
  phone?: string | null;
  email?: string | null;
  companions?: number | null;
}
interface Props { guests: ExportGuest[]; eventName?: string }

const HEADERS = [
  "Όνομα Καλεσμένου",
  "Κατάσταση RSVP",
  "Επιλογή Μενού",
  "Αλλεργίες/Περιορισμοί",
  "Τηλέφωνο/Email",
  "Συνοδοί",
];
const STATUS: Record<string, string> = {
  attending: "Παρών",
  yes: "Παρών",
  declined: "Απών",
  no: "Απών",
  pending: "Σε αναμονή",
};

const buildRows = (g: ExportGuest[]) =>
  g.map((x) => [
    x.guestName,
    STATUS[x.rsvpStatus] ?? x.rsvpStatus,
    x.menuChoice ?? "",
    [
      x.allergies,
      Array.isArray(x.dietaryRestrictions)
        ? x.dietaryRestrictions.join(", ")
        : x.dietaryRestrictions,
    ]
      .filter(Boolean)
      .join(" | "),
    [x.phone, x.email].filter(Boolean).join(" / "),
    String(x.companions ?? 0),
  ]);

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const csvCell = (s: string) => `"${s.replace(/"/g, '""')}"`;

export default function GuestListExport({
  guests,
  eventName = "Λίστα Καλεσμένων",
}: Props) {
  const exportCsv = () => {
    const rows = buildRows(guests);
    const lines = [HEADERS, ...rows]
      .map((r) => r.map(csvCell).join(";"))
      .join("\r\n");
    // BOM → correct Greek in Excel; semicolon separator for Greek locale
    const blob = new Blob(["﻿" + "sep=;\r\n" + lines], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: `kalesma-guests-${new Date().toISOString().slice(0, 10)}.csv`,
    });
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    const w = window.open("", "_blank");
    if (!w) {
      alert("Επιτρέψτε τα pop-ups για την εξαγωγή PDF.");
      return;
    }
    const attending = guests.filter((g) =>
      ["attending", "yes"].includes(g.rsvpStatus),
    ).length;
    const rows = buildRows(guests);
    const body = rows
      .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
      .join("");
    w.document.write(`<!doctype html>
<html lang="el">
<head>
  <meta charset="utf-8">
  <title>${esc(eventName)}</title>
  <style>
    @page { size: A4 landscape; margin: 12mm }
    body { font-family: Arial, "Segoe UI", sans-serif; color: #111 }
    h1 { font-size: 18px; margin: 0 0 4px }
    p { margin: 0 0 12px; font-size: 12px; color: #555 }
    table { width: 100%; border-collapse: collapse; font-size: 11px }
    th, td { border: 1px solid #bbb; padding: 5px 6px; text-align: left; vertical-align: top }
    th { background: #f0e9d6 }
    tr { page-break-inside: avoid }
    thead { display: table-header-group }
  </style>
</head>
<body>
  <h1>${esc(eventName)}</h1>
  <p>Σύνολο: ${guests.length} · Παρόντες: ${attending} · ${new Date().toLocaleDateString("el-GR")} · kalesma.online</p>
  <table>
    <thead><tr>${HEADERS.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
    <tbody>${body}</tbody>
  </table>
  <script>window.onload = function(){ window.print(); }</script>
</body>
</html>`);
    w.document.close();
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button variant="outline" onClick={exportCsv} disabled={!guests.length}>
        <FileSpreadsheet className="mr-2 h-4 w-4" />
        Εξαγωγή σε Excel (CSV)
      </Button>
      <Button variant="outline" onClick={exportPdf} disabled={!guests.length}>
        <FileText className="mr-2 h-4 w-4" />
        Εξαγωγή σε PDF
      </Button>
    </div>
  );
}
