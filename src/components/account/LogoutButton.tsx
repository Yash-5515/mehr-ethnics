"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST", redirect: "manual" });
        router.push("/");
        router.refresh();
      }}
      className="btn btn-dark-outline"
    >
      Sign out
    </button>
  );
}
