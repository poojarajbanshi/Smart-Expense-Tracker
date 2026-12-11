
import {
  Utensils,
  House,
  Car,
  ShoppingBag,
  Film,
  Zap,
  HeartPulse,
  Wallet,
  Briefcase,
  PiggyBank,
  CircleDollarSign,
  TrendingUp,
} from "lucide-react";

export const GAUGE_COLORS = {
  Income: {
    stroke: "#0d9488",
    trail: "#ccfbf1",
  },
  Spent: {
    stroke: "#f97316",
    trail: "#ffedd5",
  },
  Savings: {
    stroke: "#0891b2",
    trail: "#cffafe",
  },
};

export const COLORS = [
  "#0d9488",
  "#0f766e",
  "#0891b2",
  "#0e7490",
  "#f97316",
  "#ea580c",
  "#14b8a6",
];

export const INCOME_COLORS = [
  "#0d9488",
  "#0891b2",
  "#14b8a6",
  "#0f766e",
];

export const INCOME_CATEGORY_ICONS = {
  Salary: Wallet,
  Freelance: Briefcase,
  Business: TrendingUp,
  Investment: CircleDollarSign,
  Savings: PiggyBank,
  Other: CircleDollarSign,
};

export const EXPENSE_CATEGORY_ICONS = {
  Food: Utensils,
  Housing: House,
  Transport: Car,
  Shopping: ShoppingBag,
  Entertainment: Film,
  Utilities: Zap,
  Healthcare: HeartPulse,
  Education: Briefcase,
  Other: CircleDollarSign,
};

export const CATEGORY_ICONS_Inc = INCOME_CATEGORY_ICONS;
export const CATEGORY_ICONS = EXPENSE_CATEGORY_ICONS;

export const colorClasses = {
  income: "text-teal-600",
  expense: "text-orange-600",
  savings: "text-cyan-600",
  balance: "text-blue-600",
};
