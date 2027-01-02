import fs from "fs";
import path from "path";
import crypto from "crypto";

export interface BannerConfig {
  enabled: boolean;
  text: string;
  type: "info" | "success" | "warning" | "promo";
  linkText: string;
  linkUrl: string;
}

export interface PopupNoticeConfig {
  enabled: boolean;
  title: string;
  message: string;
}

export interface ServiceConfig {
  id: string;
  name: string;
  category: "cards" | "utilities";
  enabled: boolean;
  price: number;
  paymentRequired: boolean;
}

export interface UpiConfig {
  upiId: string;
  payeeName: string;
  minTopup: number;
  quickAmounts: number[];
  razorpayEnabled: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  balance: number;
  status: "ACTIVE" | "BLOCKED";
  createdAt: string;
  lastLoginAt: string;
}

export interface TopupRequest {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  amount: number;
  utr: string;
  screenshot?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  note: string;
  createdAt: string;
  processedAt?: string;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  type: "CREDIT" | "DEBIT";
  amount: number;
  balanceAfter: number;
  purpose: string;
  referenceId: string;
  createdAt: string;
}

export interface UsageLog {
  id: string;
  timestamp: string;
  serviceId: string;
  serviceName: string;
  action: "print" | "pdf" | "png_front" | "png_back" | "pdf_parse" | "lookup";
  detail: string;
  ip: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  paymentId: string;
  serviceId: string;
  serviceName: string;
  amount: number;
  status: "PAID" | "PENDING" | "FAILED" | "REFUNDED";
  gateway: string;
  customerRef: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
}

export interface AdminStore {
  auth: {
    username: string;
    passwordSalt: string;
    passwordHash: string;
    sessionSecret: string;
  };
  site: {
    brandName: string;
    tagline: string;
    supportPhone: string;
    supportEmail: string;
    maintenanceMode: boolean;
    maintenanceMessage: string;
  };
  upi: UpiConfig;
  banner: BannerConfig;
  popup: PopupNoticeConfig;
  services: ServiceConfig[];
  users: UserAccount[];
  topupRequests: TopupRequest[];
  walletTxns: WalletTransaction[];
  usageLogs: UsageLog[];
  payments: PaymentRecord[];
  auditLogs: AuditLog[];
}

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "sevacraft-admin.json");

export const DEFAULT_UPI: UpiConfig = {
  upiId: "jatinbansal1936@okicici",
  payeeName: "SevaCraft Studio",
  minTopup: 10,
  quickAmounts: [100, 200, 300, 500, 1000],
  razorpayEnabled: false,
};

export function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function createDefaultStore(): AdminStore {
  const salt = crypto.randomBytes(16).toString("hex");
  const sessionSecret = crypto.randomBytes(32).toString("hex");
  return {
    auth: {
      username: "jatin",
      passwordSalt: salt,
      passwordHash: hashPassword("Mypassword@123", salt),
      sessionSecret,
    },
    site: {
      brandName: "SevaCraft Studio",
      tagline: "Digital Card & VLE Suite",
      supportPhone: "",
      supportEmail: "",
      maintenanceMode: false,
      maintenanceMessage:
        "SevaCraft Studio is currently undergoing scheduled maintenance. Please check back shortly.",
    },
    upi: { ...DEFAULT_UPI },
    banner: {
      enabled: false,
      text: "Welcome to SevaCraft Studio — Instant CR80 PVC Farmer ID, PAN, Aadhaar, Voter & e-Shram Card Printing!",
      type: "info",
      linkText: "Open Farmer ID",
      linkUrl: "/tools/farmer-id",
    },
    popup: {
      enabled: false,
      title: "Important Notice",
      message:
        "Upload your Farmer Registration Form PDF slip to auto-fill farmer details, photo, and land records instantly.",
    },
    services: [
      { id: "farmer-id", name: "Farmer ID Card (AgriStack)", category: "cards", enabled: true, price: 20, paymentRequired: true },
      { id: "aadhaar-card", name: "Aadhaar PVC Card Maker", category: "cards", enabled: true, price: 20, paymentRequired: true },
      { id: "pan-card", name: "PAN Card Maker", category: "cards", enabled: true, price: 20, paymentRequired: true },
      { id: "voter-card", name: "Voter ID (EPIC) Card Maker", category: "cards", enabled: true, price: 20, paymentRequired: true },
      { id: "eshram-card", name: "e-Shram (UAN) Card Maker", category: "cards", enabled: true, price: 15, paymentRequired: true },
      { id: "pvc-sheet", name: "PVC Multi-Card Sheet Printer", category: "utilities", enabled: true, price: 10, paymentRequired: true },
      { id: "passport-photo", name: "Passport Photo Sheet Maker", category: "utilities", enabled: true, price: 10, paymentRequired: true },
      { id: "lookups", name: "IFSC, Pincode & Post Office Finder", category: "utilities", enabled: true, price: 0, paymentRequired: false },
    ],
    users: [],
    topupRequests: [],
    walletTxns: [],
    usageLogs: [],
    payments: [],
    auditLogs: [
      {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: "system",
        action: "INIT",
        detail: "Admin Control Panel initialized",
      },
    ],
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readAdminStore(): AdminStore {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createDefaultStore();
    writeAdminStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<AdminStore>;
    if (!parsed.auth || !parsed.services) {
      const initial = createDefaultStore();
      writeAdminStore(initial);
      return initial;
    }
    // Safe migration for existing persisted stores on VPS
    let mutated = false;
    if (!parsed.upi) {
      parsed.upi = { ...DEFAULT_UPI };
      mutated = true;
    }
    if (!Array.isArray(parsed.users)) {
      parsed.users = [];
      mutated = true;
    }
    if (!Array.isArray(parsed.topupRequests)) {
      parsed.topupRequests = [];
      mutated = true;
    }
    if (!Array.isArray(parsed.walletTxns)) {
      parsed.walletTxns = [];
      mutated = true;
    }
    const store = parsed as AdminStore;
    if (mutated) writeAdminStore(store);
    return store;
  } catch {
    const initial = createDefaultStore();
    writeAdminStore(initial);
    return initial;
  }
}

export function writeAdminStore(store: AdminStore): void {
  ensureDataDir();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), "utf-8");
  fs.renameSync(tmpPath, STORE_PATH);
}

export function appendAuditLog(store: AdminStore, actor: string, action: string, detail: string) {
  store.auditLogs.unshift({
    id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    detail,
  });
  if (store.auditLogs.length > 300) {
    store.auditLogs = store.auditLogs.slice(0, 300);
  }
}
