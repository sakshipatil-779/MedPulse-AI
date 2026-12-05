// ============================================================
// src/lib/constants/translations.ts
// Multilingual & RTL UI labels (English, Arabic RTL, Spanish, French, Hindi)
// Per ACCESSIBILITY.md §7: automatic dir="rtl" and .font-arabic support
// ============================================================
import type { SupportedLanguage } from '@/types';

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
}> = {
  en: {
    subtitle: 'Predictive Medicine Supply & Redistribution Intelligence',
    generateBrief: 'Generate AI Decision Briefing',
    criticalAlertPrefix: 'Critical Stockout Alert',
  },
  ar: {
    subtitle: 'منصة الذكاء التنبؤي لإمدادات الأدوية وإعادة التوزيع',
    generateBrief: 'إنشاء ملخص القرار بالذكاء الاصطناعي',
    criticalAlertPrefix: 'تنبيه نفاد مخزون حرج',
  },
  es: {
    subtitle: 'Inteligencia Predictiva de Suministro y Redistribución Médica',
    generateBrief: 'Generar Informe de Decisión IA',
    criticalAlertPrefix: 'Alerta Crítica de Desabastecimiento',
  },
  fr: {
    subtitle: 'Intelligence Prédictive d’Approvisionnement et Redistribution',
    generateBrief: 'Générer le Briefing Décisionnel IA',
    criticalAlertPrefix: 'Alerte Rupture Critique',
  },
  hi: {
    subtitle: 'भविष्य कहनेवाला दवा आपूर्ति और पुनर्वितरण खुफिया मंच',
    generateBrief: 'एआई निर्णय ब्रीफिंग तैयार करें',
    criticalAlertPrefix: 'गंभीर स्टॉकआउट चेतावनी',
  },
};
