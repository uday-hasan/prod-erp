import React from "react";
import VatSettingsTable, {
  type VatRow,
} from "@/components/settings/vat-settings";

const VatSettings = () => {
  // Generate 160 sample VAT rows
  const data: VatRow[] = Array.from({ length: 160 }, (_, i) => {
    const id = (i + 1).toString();
    const detailsBase = [
      "Standard VAT",
      "Reduced VAT",
      "Zero-rated VAT",
      "Exempt VAT",
      "Special Scheme VAT",
      "Import VAT",
      "Service VAT",
      "Goods VAT",
      "Luxury VAT",
      "Environmental VAT",
    ];

    const details = `${detailsBase[i % detailsBase.length]} #${i + 1}`;
    const percentage = (i % 20) + 1 + (i % 3) * 0.25; // 1%..20% with small variance
    const status = i % 7 === 0 ? "Inactive" : "Active";

    const now = new Date();
    const created = new Date(now);
    created.setDate(now.getDate() - ((i * 2) % 180));

    return {
      id,
      details,
      percentage,
      status: status as "Active" | "Inactive",
      createdAt: created.toISOString(),
    };
  });

  return <VatSettingsTable data={data} />;
};

export default VatSettings;
