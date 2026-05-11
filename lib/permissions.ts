export const roleLabels: Record<string, string> = {
  fincity_super_admin: "FinCity Süper Admin",
  super_admin: "FinCity Süper Admin",
  admin: "Yönetici",
  company_admin: "Şirket Yöneticisi",
  manager: "Yönetici",
  finance_manager: "Finans Yöneticisi",
  accountant: "Mali Müşavir",
  user: "Kullanıcı",
};

export function getRoleLabel(role: string | null | undefined) {
  if (!role) return "Kullanıcı";
  return roleLabels[role] ?? role;
}
