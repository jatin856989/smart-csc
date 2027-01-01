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
  banner: BannerConfig;
  popup: PopupNoticeConfig;
  services: ServiceConfig[];
  usageLogs: UsageLog[];
  payments: PaymentRecord[];
  auditLogs: AuditLog[];
}

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "sevacraft-admin.json");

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
      maintenanceMessage: "SevaCraft Studio is currently undergoing scheduled maintenance. Please check back shortly.",
    },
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
      message: "Upload your Farmer Registration Form PDF slip to auto-fill farmer details, photo, and land records instantly.",
    },
    services: [
      { id: "farmer-id", name: "Farmer ID Card (AgriStack)", category: "cards", enabled: true, price: 20, paymentRequired: false },
      { id: "aadhaar-card", name: "Aadhaar PVC Card Maker", category: "cards", enabled: true, price: 20, paymentRequired: false },
      { id: "pan-card", name: "PAN Card Maker", category: "cards", enabled: true, price: 20, paymentRequired: false },
      { id: "voter-card", name: "Voter ID (EPIC) Card Maker", category: "cards", enabled: true, price: 20, paymentRequired: false },
      { id: "eshram-card", name: "e-Shram (UAN) Card Maker", category: "cards", enabled: true, price: 15, paymentRequired: false },
      { id: "pvc-sheet", name: "PVC Multi-Card Sheet Printer", category: "utilities", enabled: true, price: 10, paymentRequired: false },
      { id: "passport-photo", name: "Passport Photo Sheet Maker", category: "utilities", enabled: true, price: 10, paymentRequired: false },
      { id: "lookups", name: "IFSC, Pincode & Post Office Finder", category: "utilities", enabled: true, price: 0, paymentRequired: false },
    ],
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
    const parsed = JSON.parse(raw) as AdminStore;
    if (!parsed.auth || !parsed.services) {
      const initial = createDefaultStore();
      writeAdminStore(initial);
      return initial;
    }
    return parsed;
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
