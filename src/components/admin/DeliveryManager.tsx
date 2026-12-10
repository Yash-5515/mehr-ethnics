"use client";

import { useState } from "react";
import { Card, Area, Label, Text, Toggle, useAdminSave } from "./ui";
import type { DeliveryConfig } from "@/lib/types";

export function DeliveryManager({ delivery }: { delivery: DeliveryConfig }) {
  const { save, saving, msg, err } = useAdminSave();
  const [d, setD] = useState<DeliveryConfig>(delivery);
  const [newPin, setNewPin] = useState({ code: "", city: "", days: 2, cod: true });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-[26px] leading-none">Delivery & COD</h1>
        <p className="mt-1 text-[11px] text-[#6B6560]">
          These rules run the PIN code checker, shipping charges and Cash on Delivery on the storefront.
        </p>
      </div>

      <Card title="Charges">
        <div className="grid gap-3 sm:grid-cols-3">
          <Text label="Local delivery charge (₹)" type="number" value={d.localCharge} onChange={(v) => setD({ ...d, localCharge: Number(v) })} />
          <Text label="Free local above (₹)" type="number" value={d.localFreeAbove} onChange={(v) => setD({ ...d, localFreeAbove: Number(v) })} />
          <Text label="COD handling fee (₹)" type="number" value={d.codCharge} onChange={(v) => setD({ ...d, codCharge: Number(v) })} />
          <Text label="National shipping (₹)" type="number" value={d.nationalCharge} onChange={(v) => setD({ ...d, nationalCharge: Number(v) })} />
          <Text label="Free national above (₹)" type="number" value={d.nationalFreeAbove} onChange={(v) => setD({ ...d, nationalFreeAbove: Number(v) })} />
          <Text label="National estimate" value={d.nationalDays} onChange={(v) => setD({ ...d, nationalDays: v })} />
        </div>
        <div className="mt-3 flex flex-wrap gap-5">
          <Toggle label="Cash on Delivery enabled" checked={d.codEnabled} onChange={(v) => setD({ ...d, codEnabled: v })} />
          <Toggle label="Pan-India shipping enabled" checked={d.panIndiaEnabled} onChange={(v) => setD({ ...d, panIndiaEnabled: v })} />
        </div>
        <Area label="Dispatch note shown at checkout" value={d.cutoffNote} onChange={(v) => setD({ ...d, cutoffNote: v })} rows={2} className="mt-3" />
      </Card>

      <Card title="Serviceable PIN codes" subtitle={`${d.localPins.length} local PIN codes. Other PIN codes follow the pan-India rule when enabled.`}>
        <div className="max-h-80 overflow-y-auto">
          <table className="w-full text-[12px]">
            <thead className="sticky top-0 bg-[#FAF7F1] text-left text-[9px] uppercase tracking-[0.14em] text-[#6B6560]">
              <tr>
                <th className="py-1.5">PIN</th>
                <th className="py-1.5">Area / city</th>
                <th className="py-1.5">Days</th>
                <th className="py-1.5">COD</th>
                <th className="py-1.5" />
              </tr>
            </thead>
            <tbody>
              {d.localPins.map((p, i) => (
                <tr key={p.code + i} className="border-t border-[#292724]/10">
                  <td className="py-1.5 pr-2">
                    <input value={p.code} onChange={(e) => setD({ ...d, localPins: d.localPins.map((x, xi) => (xi === i ? { ...x, code: e.target.value.replace(/\D/g, "").slice(0, 6) } : x)) })} className="w-20 border border-[#292724]/20 bg-white px-1.5 py-1 text-[11.5px]" />
                  </td>
                  <td className="py-1.5 pr-2">
                    <input value={p.city} onChange={(e) => setD({ ...d, localPins: d.localPins.map((x, xi) => (xi === i ? { ...x, city: e.target.value } : x)) })} className="w-full border border-[#292724]/20 bg-white px-1.5 py-1 text-[11.5px]" />
                  </td>
                  <td className="py-1.5 pr-2">
                    <input type="number" value={p.days} onChange={(e) => setD({ ...d, localPins: d.localPins.map((x, xi) => (xi === i ? { ...x, days: Number(e.target.value) } : x)) })} className="w-14 border border-[#292724]/20 bg-white px-1.5 py-1 text-[11.5px]" />
                  </td>
                  <td className="py-1.5 pr-2">
                    <input type="checkbox" checked={p.cod} onChange={(e) => setD({ ...d, localPins: d.localPins.map((x, xi) => (xi === i ? { ...x, cod: e.target.checked } : x)) })} className="accent-[#632B32]" />
                  </td>
                  <td className="py-1.5 text-right">
                    <button onClick={() => setD({ ...d, localPins: d.localPins.filter((_, xi) => xi !== i) })} className="text-[9.5px] uppercase tracking-[0.1em] text-[#632B32]">Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 grid items-end gap-2 sm:grid-cols-5">
          <Text label="New PIN" value={newPin.code} onChange={(v) => setNewPin({ ...newPin, code: v.replace(/\D/g, "").slice(0, 6) })} />
          <Text label="Area" value={newPin.city} onChange={(v) => setNewPin({ ...newPin, city: v })} />
          <Text label="Days" type="number" value={newPin.days} onChange={(v) => setNewPin({ ...newPin, days: Number(v) })} />
          <label className="flex items-center gap-2 pb-2 text-[11px]">
            <input type="checkbox" checked={newPin.cod} onChange={(e) => setNewPin({ ...newPin, cod: e.target.checked })} className="accent-[#632B32]" /> COD
          </label>
          <button
            onClick={() => {
              if (newPin.code.length !== 6) return;
              setD({ ...d, localPins: [...d.localPins, newPin] });
              setNewPin({ code: "", city: "", days: 2, cod: true });
            }}
            className="border border-[#292724]/25 px-3 py-2 text-[9.5px] uppercase tracking-[0.14em]"
          >
            Add PIN
          </button>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <button onClick={() => save("/api/admin/delivery", "PUT", d)} disabled={saving} className="bg-[#632B32] px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7] disabled:opacity-50">
          {saving ? "Saving…" : "Save delivery rules"}
        </button>
        {msg && <span className="text-[11px] text-[#303B32]">{msg}</span>}
        {err && <span className="text-[11px] text-[#632B32]">{err}</span>}
      </div>
    </div>
  );
}
