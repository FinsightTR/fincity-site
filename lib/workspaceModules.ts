export type WorkspaceModuleSlug =
  | "dashboard"
  | "raporlama"
  | "butce-performans"
  | "nakit-akisi"
  | "teknokent-arge"
  | "belgeler"
  | "mali-surecler";

export type WorkspaceModuleSection = {
  title: string;
  description: string;
  items?: string[];
};

export type WorkspaceModuleConfig = {
  slug: WorkspaceModuleSlug;
  title: string;
  description: string;
  aliases: string[];
  sections: WorkspaceModuleSection[];
};

export const workspaceModuleConfigs: WorkspaceModuleConfig[] = [
  {
    slug: "dashboard",
    title: "Dashboard",
    description: "Genel görünüm, yaklaşan raporlar, açık görevler ve son dokümanların çalışma alanı özeti.",
    aliases: ["dashboard", "workspace_dashboard", "portal_dashboard", "genel-gorunum", "genel_gorunum"],
    sections: [
      {
        title: "Genel görünüm",
        description: "Yetkili modüller, güncel çalışma alanı durumu ve operasyonel özetler.",
      },
      {
        title: "Yaklaşan raporlar",
        description: "Dönem kapanışı ve raporlama takviminde izlenecek başlıklar.",
      },
      {
        title: "Açık görevler",
        description: "Şirket çalışma alanı için açık aksiyonlar.",
      },
      {
        title: "Son dokümanlar",
        description: "Yetkili kullanıcıların erişebileceği güncel doküman kayıtları.",
      },
    ],
  },
  {
    slug: "raporlama",
    title: "Raporlama",
    description: "Yönetim raporları, KPI görünümü ve dönem kapanış notları için güvenli raporlama alanı.",
    aliases: ["raporlama", "reporting", "reports", "management_reporting", "yonetim-raporlari", "yonetim_raporlari"],
    sections: [
      {
        title: "Yönetim raporları",
        description: "Yönetim ekibi için hazırlanacak dönemsel rapor başlıkları.",
      },
      {
        title: "KPI görünümü",
        description: "Operasyonel ve finansal performans göstergeleri için özet alan.",
      },
      {
        title: "Dönem kapanış notları",
        description: "Kapanış sürecinde izlenecek değerlendirme ve kontrol notları.",
      },
    ],
  },
  {
    slug: "butce-performans",
    title: "Bütçe & Performans",
    description: "Bütçe kullanımı, P&L takibi ve sapma analizlerinin şirket bazlı izleme alanı.",
    aliases: ["butce-performans", "butce_performans", "budget_performance", "budget", "butce", "performance", "pnl"],
    sections: [
      {
        title: "Bütçe kullanım görünümü",
        description: "Bütçe kalemleri ve gerçekleşen kullanımın izleme alanı.",
      },
      {
        title: "P&L takip alanı",
        description: "Gelir tablosu kırılımlarının dönemsel takip yüzeyi.",
      },
      {
        title: "Sapma analizi",
        description: "Planlanan ve gerçekleşen değerler arasındaki farkların değerlendirme alanı.",
      },
    ],
  },
  {
    slug: "nakit-akisi",
    title: "Nakit Akışı",
    description: "12 haftalık projeksiyon, tahsilat/ödeme planı ve riskli dönemlerin izlenmesi.",
    aliases: ["nakit-akisi", "nakit_akisi", "cash_flow", "cashflow", "cash-flow"],
    sections: [
      {
        title: "12 haftalık projeksiyon",
        description: "Kısa vadeli nakit görünümü için haftalık projeksiyon alanı.",
      },
      {
        title: "Tahsilat / ödeme planı",
        description: "Beklenen tahsilat ve ödeme hareketlerinin koordinasyon alanı.",
      },
      {
        title: "Riskli dönemler",
        description: "Sıkışma riski taşıyan dönemlerin erken uyarı alanı.",
      },
    ],
  },
  {
    slug: "teknokent-arge",
    title: "Teknokent / Ar-Ge",
    description: "Teknokent, Ar-Ge, teşvik ve proje hazırlık süreçlerinin takip alanı.",
    aliases: ["teknokent-arge", "teknokent_arge", "teknokent", "arge", "ar-ge", "r_and_d", "research_development"],
    sections: [
      {
        title: "Proje listesi",
        description: "Teknokent ve Ar-Ge kapsamındaki projelerin izleme alanı.",
      },
      {
        title: "Personel eşleştirme",
        description: "Proje ve personel bağlantılarının kontrol alanı.",
      },
      {
        title: "Muafiyet / teşvik takip alanı",
        description: "Muafiyet, teşvik ve destek başlıklarının dönemsel takip alanı.",
      },
      {
        title: "TÜBİTAK / Ar-Ge süreçleri hazırlık alanı",
        description: "Başvuru, raporlama ve hazırlık süreçleri için koordinasyon yüzeyi.",
      },
    ],
  },
  {
    slug: "belgeler",
    title: "Belgeler",
    description: "Doküman listesi, kategori alanları ve sonraki faz yükleme hazırlığı.",
    aliases: ["belgeler", "documents", "document_management", "dokumanlar", "dokuman", "files"],
    sections: [
      {
        title: "Doküman listesi",
        description: "Şirket çalışma alanına ait doküman kayıtları.",
      },
      {
        title: "Kategori alanları",
        description: "Dokümanların süreç ve konu bazlı sınıflandırma alanı.",
      },
      {
        title: "Yükleme alanı sonraki faz notu",
        description: "Dosya yükleme akışı bir sonraki fazda etkinleştirilecek.",
      },
    ],
  },
  {
    slug: "mali-surecler",
    title: "Mali Süreçler",
    description: "Muhasebe kapanışı, bordro/beyan takibi ve mali müşavir koordinasyon alanı.",
    aliases: [
      "mali-surecler",
      "mali_surecler",
      "mali-musavirlik",
      "mali_musavirlik",
      "accounting",
      "financial_processes",
      "muhasebe",
    ],
    sections: [
      {
        title: "Muhasebe kapanış checklist",
        description: "Dönem kapanışında izlenecek kontrol başlıkları.",
      },
      {
        title: "Bordro / beyan / dönemsel takip",
        description: "Bordro, beyanname ve dönemsel yükümlülükler için takip alanı.",
      },
      {
        title: "Mali müşavir koordinasyon alanı",
        description: "Mali müşavirlik ekibiyle yürütülecek aksiyonların koordinasyon yüzeyi.",
      },
    ],
  },
];

export const userManagementModuleConfig = {
  slug: "yetkiler",
  title: "Yetkiler",
  description: "Kullanıcı rolleri ve modül yetkileri matrisi.",
  aliases: ["user_management", "users_permissions", "permissions", "yetkiler", "kullanici_yonetimi", "kullanici-yonetimi"],
};

export function getWorkspaceModuleConfig(slug: WorkspaceModuleSlug) {
  return workspaceModuleConfigs.find((module) => module.slug === slug);
}
