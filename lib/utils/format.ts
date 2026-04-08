import dayjs from "dayjs";

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0
  }).format(value);
}

export function formatDate(value: string) {
  return dayjs(value).format("DD MMM YYYY");
}

export function formatMonth(value: string) {
  return dayjs(`${value}-01`).format("MMMM YYYY");
}
