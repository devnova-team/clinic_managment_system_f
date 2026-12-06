import type { RevenueDataPoint } from "../types/owner.types";

export const ownerService = {
  getRevenueSeries: async (range: "today" | "7" | "30"): Promise<RevenueDataPoint[]> => {
    if (range === "today") {
      return [
        { day: "09", value: 2.4 },
        { day: "10", value: 3.6 },
        { day: "11", value: 3.9, isHighlighted: true },
        { day: "12", value: 2.5 },
        { day: "13", value: 1.6 },
      ];
    }

    if (range === "7") {
      return [
        { day: "Wed 21", value: 22.5 },
        { day: "Thu 22", value: 21.0 },
        { day: "Fri 23", value: 26.3, isHighlighted: true },
        { day: "Sat 24", value: 18.2 },
        { day: "Sun 25", value: 19.5 },
        { day: "Mon 26", value: 20.5 },
        { day: "Tue 27", value: 14.0 },
      ];
    }

    return Array.from({ length: 30 }, (_, i) => ({
      day: String(i + 1),
      value: Number((15 + ((i * 7) % 12)).toFixed(1)),
      isHighlighted: i === 25,
    }));
  },
};