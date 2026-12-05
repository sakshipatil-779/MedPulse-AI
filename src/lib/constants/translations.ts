// ============================================================
// src/lib/constants/translations.ts
// Multilingual & RTL UI labels (English, Arabic RTL, Spanish, French, Hindi)
// ============================================================
import { TabId, type SupportedLanguage } from '@/types';

export interface LanguageMeta {
  code: SupportedLanguage;
  label: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ar', label: 'العربية (RTL)', dir: 'rtl' },
  { code: 'es', label: 'Español', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'hi', label: 'हिन्दी', dir: 'ltr' },
];

export const UI_COPY: Record<SupportedLanguage, {
  subtitle: string;
  generateBrief: string;
  criticalAlertPrefix: string;
  tabs: Record<TabId, string>;
}> = {
  en: {
    subtitle: 'Predictive Medicine Supply & Redistribution Intelligence',
    generateBrief: 'Generate AI Decision Briefing',
    criticalAlertPrefix: 'Critical Stockout Alert',
    tabs: {
      [TabId.Dashboard]: 'Stockout Forecast',
      [TabId.Expiry]: 'Expiry Risk',
      [TabId.Redistribution]: 'Redistribution',
      [TabId.Procurement]: 'Procurement',
      [TabId.Intelligence]: 'AI Decision Brief',
    },
  },
  ar: {
    subtitle: 'منصة الذكاء التنبؤي لإمدادات الأدوية وإعادة التوزيع',
    generateBrief: 'إنشاء ملخص القرار بالذكاء الاصطناعي',
    criticalAlertPrefix: 'تنبيه نفاد مخزون حرج',
    tabs: {
      [TabId.Dashboard]: 'توقعات النفاد',
      [TabId.Expiry]: 'مخاطر الصلاحية',
      [TabId.Redistribution]: 'إعادة التوزيع',
      [TabId.Procurement]: 'المشتريات',
      [TabId.Intelligence]: 'ملخص القرار الذكي',
    },
  },
  es: {
    subtitle: 'Inteligencia Predictiva de Suministro y Redistribución Médica',
    generateBrief: 'Generar Informe de Decisión IA',
    criticalAlertPrefix: 'Alerta Crítica de Desabastecimiento',
    tabs: {
      [TabId.Dashboard]: 'Pronóstico',
      [TabId.Expiry]: 'Caducidad',
      [TabId.Redistribution]: 'Redistribución',
      [TabId.Procurement]: 'Compras',
      [TabId.Intelligence]: 'Decisión IA',
    },
  },
  fr: {
    subtitle: 'Intelligence Prédictive d’Approvisionnement et Redistribution',
    generateBrief: 'Générer le Briefing Décisionnel IA',
    criticalAlertPrefix: 'Alerte Rupture Critique',
    tabs: {
      [TabId.Dashboard]: 'Prévisions',
      [TabId.Expiry]: 'Péremption',
      [TabId.Redistribution]: 'Redistribution',
      [TabId.Procurement]: 'Achats',
      [TabId.Intelligence]: 'Décision IA',
    },
  },
  hi: {
    subtitle: 'भविष्य कहनेवाला दवा आपूर्ति और पुनर्वितरण खुफिया मंच',
    generateBrief: 'एआई निर्णय ब्रीफिंग तैयार करें',
    criticalAlertPrefix: 'गंभीर स्टॉकआउट चेतावनी',
    tabs: {
      [TabId.Dashboard]: 'स्टॉकआउट पूर्वानुमान',
      [TabId.Expiry]: 'समाप्ति जोखिम',
      [TabId.Redistribution]: 'पुनर्वितरण',
      [TabId.Procurement]: 'खरीद योजना',
      [TabId.Intelligence]: 'एआई निर्णय',
    },
  },
};
