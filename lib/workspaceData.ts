import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient, User } from "@supabase/supabase-js";

import { getRoleLabel } from "@/lib/permissions";
import type { WorkspaceModuleConfig } from "@/lib/workspaceModules";

type Row = Record<string, unknown>;

export type WorkspaceCompanyModule = {
  id: string;
  title: string;
  description: string;
  isEnabled: boolean;
  isExternal: boolean;
  externalUrl: string | null;
  sortOrder: number;
  identifiers: string[];
};

export type WorkspaceRolePermission = {
  id: string;
  title: string;
  canView: boolean;
  identifiers: string[];
};

export type WorkspaceRecordSummary = {
  id: string;
  title: string;
  description: string;
};

export type WorkspaceContext = {
  user: User;
  companyId: string;
  companyName: string;
  userName: string;
  role: string;
  roleLabel: string;
  modules: WorkspaceCompanyModule[];
  permissions: WorkspaceRolePermission[];
  tasks: WorkspaceRecordSummary[];
  documents: WorkspaceRecordSummary[];
};

export type WorkspaceContextResult =
  | { status: "ready"; workspace: WorkspaceContext }
  | { status: "unauthenticated" }
  | { status: "unconfigured" }
  | { status: "missing-workspace" }
  | { status: "error" };

export type WorkspaceModuleAccess = {
  module: WorkspaceCompanyModule | null;
  hasPermission: boolean;
  canOpen: boolean;
  isVisible: boolean;
  message: string | null;
};

const SUPABASE_URL = "NEXT_PUBLIC_SUPABASE_URL";
const SUPABASE_ANON_KEY = "NEXT_PUBLIC_SUPABASE_ANON_KEY";

async function createWorkspaceClient() {
  const supabaseUrl = process.env[SUPABASE_URL];
  const supabaseAnonKey = process.env[SUPABASE_ANON_KEY];

  if (!supabaseUrl || !supabaseAnonKey) return null;

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll() {
        // Server components cannot write response cookies.
      },
    },
  });
}

function asRow(value: unknown): Row | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Row;
}

function asRows(value: unknown): Row[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const row = asRow(item);
    return row ? [row] : [];
  });
}

function firstRelated(value: unknown): Row | null {
  if (Array.isArray(value)) return asRow(value[0]);
  return asRow(value);
}

function stringValue(row: Row | null | undefined, keys: string[]) {
  if (!row) return null;

  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }

  return null;
}

function numberValue(row: Row | null | undefined, keys: string[], fallback = 0) {
  const raw = stringValue(row, keys);
  if (!raw) return fallback;

  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

function booleanValue(value: unknown, fallback = true) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["false", "0", "no", "hayir", "hayır"].includes(normalized)) return false;
    if (["true", "1", "yes", "evet"].includes(normalized)) return true;
  }
  return fallback;
}

export function normalizeWorkspaceIdentifier(value: string | null | undefined) {
  if (!value) return "";

  const withTurkishCharacters = value
    .replace(/[İIı]/g, "i")
    .replace(/[Ğğ]/g, "g")
    .replace(/[Üü]/g, "u")
    .replace(/[Şş]/g, "s")
    .replace(/[Öö]/g, "o")
    .replace(/[Çç]/g, "c");

  return withTurkishCharacters
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function uniqueIdentifiers(values: Array<string | null | undefined>) {
  return Array.from(
    new Set(values.map(normalizeWorkspaceIdentifier).filter(Boolean))
  );
}

function collectModuleIdentifiers(row: Row, relatedModule: Row | null) {
  return uniqueIdentifiers([
    stringValue(row, ["module_id", "module_key", "module_slug", "slug", "key", "code", "name", "title"]),
    stringValue(relatedModule, ["id"]),
    stringValue(relatedModule, ["module_id", "module_key", "module_slug", "slug", "key", "code", "name", "title"]),
    stringValue(relatedModule, ["display_name", "label"]),
  ]);
}

async function maybeSingleByColumn(
  supabase: SupabaseClient,
  table: string,
  column: string,
  value: string
) {
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .eq(column, value)
    .limit(1)
    .maybeSingle();

  if (error) return null;
  return asRow(data);
}

async function getProfile(supabase: SupabaseClient, userId: string) {
  const byId = await maybeSingleByColumn(supabase, "profiles", "id", userId);
  if (byId) return byId;
  return maybeSingleByColumn(supabase, "profiles", "user_id", userId);
}

async function getMembership(supabase: SupabaseClient, userId: string) {
  const withCompany = await supabase
    .from("company_memberships")
    .select("*, companies(*)")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();

  if (!withCompany.error) return asRow(withCompany.data);

  return maybeSingleByColumn(supabase, "company_memberships", "user_id", userId);
}

async function getCompany(supabase: SupabaseClient, companyId: string) {
  return maybeSingleByColumn(supabase, "companies", "id", companyId);
}

async function getCompanyModules(supabase: SupabaseClient, companyId: string) {
  const { data, error } = await supabase
    .from("company_modules")
    .select("*, modules(*)")
    .eq("company_id", companyId);

  if (error) return [];

  return asRows(data)
    .map((row) => {
      const relatedModule = firstRelated(row.modules);
      const moduleId =
        stringValue(relatedModule, ["id"]) ??
        stringValue(row, ["module_id", "id"]) ??
        crypto.randomUUID();
      const title =
        stringValue(relatedModule, ["name", "title", "display_name", "label"]) ??
        stringValue(row, ["name", "title", "module_key", "module_slug"]) ??
        "Modül";
      const description =
        stringValue(relatedModule, ["description", "summary"]) ??
        stringValue(row, ["description", "summary"]) ??
        "Güvenli çalışma alanı modülü.";
      const externalUrl =
        stringValue(row, ["external_url", "url"]) ??
        stringValue(relatedModule, ["external_url", "url"]) ??
        null;
      const moduleType =
        normalizeWorkspaceIdentifier(
          stringValue(row, ["module_type", "type"]) ??
            stringValue(relatedModule, ["module_type", "type"])
        );
      const isExternal =
        booleanValue(row.is_external, false) ||
        booleanValue(relatedModule?.is_external, false) ||
        moduleType === "external";

      return {
        id: moduleId,
        title,
        description,
        isEnabled: booleanValue(row.is_enabled, true),
        isExternal,
        externalUrl,
        sortOrder: numberValue(row, ["sort_order", "position", "order"], 0),
        identifiers: collectModuleIdentifiers(row, relatedModule),
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title, "tr"));
}

async function getRolePermissions(supabase: SupabaseClient, role: string) {
  const { data, error } = await supabase
    .from("role_permissions")
    .select("*, modules(*)")
    .eq("role", role);

  if (error) return [];

  return asRows(data).map((row) => {
    const relatedModule = firstRelated(row.modules);
    const id =
      stringValue(row, ["id", "module_id", "module_key", "module_slug"]) ??
      stringValue(relatedModule, ["id"]) ??
      crypto.randomUUID();
    const title =
      stringValue(relatedModule, ["name", "title", "display_name", "label"]) ??
      stringValue(row, ["module_key", "module_slug", "name", "title"]) ??
      "Modül";

    return {
      id,
      title,
      canView: booleanValue(row.can_view, false),
      identifiers: collectModuleIdentifiers(row, relatedModule),
    };
  });
}

function summarizeRows(rows: Row[]) {
  return rows.slice(0, 6).map((row, index) => ({
    id: stringValue(row, ["id", "uuid"]) ?? String(index + 1),
    title:
      stringValue(row, ["title", "name", "file_name", "document_name", "subject"]) ??
      "Kayıt",
    description:
      stringValue(row, ["description", "status", "category", "type"]) ??
      "Şirket çalışma alanı kaydı.",
  }));
}

async function getCompanyRecords(
  supabase: SupabaseClient,
  table: "tasks" | "documents",
  companyId: string
) {
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .eq("company_id", companyId)
    .limit(6);

  if (error) return [];
  return summarizeRows(asRows(data));
}

function hasMatchingIdentifier(source: string[], target: string[]) {
  const targetSet = new Set(target.map(normalizeWorkspaceIdentifier).filter(Boolean));
  return source.some((identifier) => targetSet.has(identifier));
}

function isPrivilegedRole(role: string) {
  const normalized = normalizeWorkspaceIdentifier(role);
  return normalized.includes("super-admin") || normalized.includes("admin");
}

export function getModuleAccess(
  workspace: WorkspaceContext,
  config: { aliases: string[]; slug: string }
): WorkspaceModuleAccess {
  const aliases = uniqueIdentifiers([config.slug, ...config.aliases]);
  const workspaceModule =
    workspace.modules.find((candidate) =>
      hasMatchingIdentifier(candidate.identifiers, aliases)
    ) ?? null;

  if (!workspaceModule) {
    return {
      module: null,
      hasPermission: false,
      canOpen: false,
      isVisible: false,
      message: "Bu modülü görüntüleme yetkiniz bulunmuyor.",
    };
  }

  const explicitPermission =
    workspace.permissions.find((permission) =>
      hasMatchingIdentifier(permission.identifiers, workspaceModule.identifiers)
    ) ??
    workspace.permissions.find((permission) =>
      hasMatchingIdentifier(permission.identifiers, aliases)
    ) ??
    null;
  const hasPermission =
    explicitPermission?.canView ??
    (workspace.permissions.length === 0 && isPrivilegedRole(workspace.role));

  if (!hasPermission) {
    return {
      module: workspaceModule,
      hasPermission: false,
      canOpen: false,
      isVisible: false,
      message: "Bu modülü görüntüleme yetkiniz bulunmuyor.",
    };
  }

  if (!workspaceModule.isEnabled) {
    return {
      module: workspaceModule,
      hasPermission: true,
      canOpen: false,
      isVisible: true,
      message: "Bu modül şirketiniz için pasif durumda.",
    };
  }

  return {
    module: workspaceModule,
    hasPermission: true,
    canOpen: true,
    isVisible: true,
    message: null,
  };
}

export function getModuleHref(config: WorkspaceModuleConfig, access: WorkspaceModuleAccess) {
  const isMaliSurecler = config.slug === "mali-surecler";

  if (isMaliSurecler && access.module?.isExternal) {
    return (
      access.module.externalUrl ??
      process.env.NEXT_PUBLIC_MALI_MUSAVIRLIK_URL ??
      null
    );
  }

  return `/portal/${config.slug}`;
}

export async function getWorkspaceContext(): Promise<WorkspaceContextResult> {
  try {
    const supabase = await createWorkspaceClient();
    if (!supabase) return { status: "unconfigured" };

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { status: "unauthenticated" };

    const profile = await getProfile(supabase, user.id);
    const membership = await getMembership(supabase, user.id);

    if (!profile || !membership) return { status: "missing-workspace" };

    const relatedCompany = firstRelated(membership.companies);
    const companyId =
      stringValue(membership, ["company_id"]) ?? stringValue(relatedCompany, ["id"]);

    if (!companyId) return { status: "missing-workspace" };

    const company = relatedCompany ?? (await getCompany(supabase, companyId));
    if (!company) return { status: "missing-workspace" };

    const userName =
      stringValue(profile, ["full_name", "name", "display_name"]) ??
      user.email ??
      "Kullanıcı";
    const role = stringValue(membership, ["role"]) ?? "user";

    const [modules, permissions, tasks, documents] = await Promise.all([
      getCompanyModules(supabase, companyId),
      getRolePermissions(supabase, role),
      getCompanyRecords(supabase, "tasks", companyId),
      getCompanyRecords(supabase, "documents", companyId),
    ]);

    return {
      status: "ready",
      workspace: {
        user,
        companyId,
        companyName: stringValue(company, ["name", "title", "legal_name"]) ?? "Şirket",
        userName,
        role,
        roleLabel: getRoleLabel(role),
        modules,
        permissions,
        tasks,
        documents,
      },
    };
  } catch {
    return { status: "error" };
  }
}
