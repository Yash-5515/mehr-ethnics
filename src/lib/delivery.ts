import type { DeliveryConfig } from "./types";

export type DeliveryCheck = {
  serviceable: boolean;
  zone: "local" | "national";
  estimate: string;
  charge: number;
  freeAbove: number;
  codAvailable: boolean;
  codCharge: number;
  message: string;
  city?: string;
};

export function checkPincode(
  rawPin: string,
  config: DeliveryConfig,
  subtotal = 0,
): DeliveryCheck {
  const pin = rawPin.replace(/\D/g, "").slice(0, 6);
  const local = config.localPins.find((p) => p.code === pin);

  if (pin.length !== 6) {
    return {
      serviceable: false,
      zone: "local",
      estimate: "",
      charge: 0,
      freeAbove: 0,
      codAvailable: false,
      codCharge: 0,
      message: "Enter a valid 6-digit PIN code.",
    };
  }

  if (local) {
    const charge = subtotal >= config.localFreeAbove ? 0 : config.localCharge;
    return {
      serviceable: true,
      zone: "local",
      estimate: `${local.days}–${local.days + 1} working days`,
      charge,
      freeAbove: config.localFreeAbove,
      codAvailable: config.codEnabled && local.cod,
      codCharge: config.codCharge,
      city: local.city,
      message: `Delivers to ${local.city} in ${local.days}–${local.days + 1} working days.`,
    };
  }

  if (config.panIndiaEnabled) {
    const charge =
      subtotal >= config.nationalFreeAbove ? 0 : config.nationalCharge;
    return {
      serviceable: true,
      zone: "national",
      estimate: config.nationalDays,
      charge,
      freeAbove: config.nationalFreeAbove,
      codAvailable: config.codEnabled,
      codCharge: config.codCharge,
      message: `Ships across India in ${config.nationalDays}.`,
    };
  }

  return {
    serviceable: false,
    zone: "local",
    estimate: "",
    charge: 0,
    freeAbove: 0,
    codAvailable: false,
    codCharge: 0,
    message:
      "We do not deliver to this PIN code yet. Please contact us on WhatsApp and we will try to arrange it.",
  };
}
