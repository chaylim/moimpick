"use client";

import { useState } from "react";
import { Meeting } from "../lib/domain";

export function AdminConfirmPanel({
  adminToken,
  dateOptionId,
  locationOptionId,
  initialStatus,
}: {
  adminToken: string;
  dateOptionId?: string;
  locationOptionId?: string;
  initialStatus: Meeting["status"];
}) {
  const [status, setStatus] = useState(initialStatus);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function confirm() {
    if (!dateOptionId || !locationOptionId) {
      setMessage("확정할 날짜와 장소 후보가 필요합니다.");
      return;
    }

    setIsSaving(true);
    setMessage("");

    try {
      const response = await fetch(`/api/admin/${adminToken}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dateOptionId, locationOptionId }),
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message ?? "약속을 확정하지 못했습니다.");
      }

      setStatus("confirmed");
      setMessage("확정됐어요. 공유 메시지를 친구들에게 보내면 됩니다.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "약속을 확정하지 못했습니다.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={confirm}
        disabled={isSaving || status === "confirmed"}
        className="min-h-13 w-full rounded-lg bg-[#2d6a4f] px-5 text-base font-black text-white disabled:bg-[#a8b2aa]"
      >
        {isSaving
          ? "확정 중"
          : status === "confirmed"
            ? "확정 완료"
            : "이대로 확정하기"}
      </button>
      {message ? (
        <p className="mt-2 rounded-md bg-[#edf8f0] px-3 py-2 text-sm font-bold text-[#2d6a4f]">
          {message}
        </p>
      ) : null}
    </div>
  );
}
