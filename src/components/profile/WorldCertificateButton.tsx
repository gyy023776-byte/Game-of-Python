"use client";

import React from "react";
import { Award } from "lucide-react";

interface WorldCertificateButtonProps {
  worldName: string;
  learnerName: string;
  completedDate?: string;
}

export function WorldCertificateButton({
  worldName,
  learnerName,
  completedDate,
}: WorldCertificateButtonProps) {
  const handleDownloadPdf = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "a4",
    });

    const width = doc.internal.pageSize.getWidth();
    const height = doc.internal.pageSize.getHeight();

    // Border frame
    doc.setDrawColor(79, 70, 229);
    doc.setLineWidth(6);
    doc.rect(28, 28, width - 56, height - 56);
    doc.setDrawColor(14, 165, 233);
    doc.setLineWidth(1.5);
    doc.rect(40, 40, width - 80, height - 80);

    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(79, 70, 229);
    doc.text("GAME OF PYTHON", width / 2, 105, { align: "center" });

    doc.setFontSize(34);
    doc.setTextColor(15, 23, 42);
    doc.text("Certificate of Completion", width / 2, 165, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(15);
    doc.setTextColor(71, 85, 105);
    doc.text("This proudly certifies that", width / 2, 220, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(28);
    doc.setTextColor(79, 70, 229);
    doc.text(learnerName || "Python Adventurer", width / 2, 270, {
      align: "center",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(15);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `has successfully mastered every topic in the "${worldName}" World`,
      width / 2,
      325,
      { align: "center" }
    );

    const dateLabel = completedDate || new Date().toLocaleDateString();
    doc.setFontSize(12);
    doc.setTextColor(100, 116, 139);
    doc.text(`Awarded on ${dateLabel}`, width / 2, 410, { align: "center" });

    const safeSlug = worldName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    doc.save(`game-of-python-${safeSlug}-certificate.pdf`);
  };

  return (
    <button
      type="button"
      onClick={handleDownloadPdf}
      className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
    >
      <Award className="h-3.5 w-3.5" aria-hidden="true" />
      Download PDF Certificate
    </button>
  );
}
