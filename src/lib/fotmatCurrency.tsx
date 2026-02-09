export const formatCurrency = (amount: string | number) => {
  const numericAmount =
    typeof amount === "number" ? amount : parseFloat(amount ?? "0");

  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(numericAmount) ? numericAmount : 0)}৳`;
};
