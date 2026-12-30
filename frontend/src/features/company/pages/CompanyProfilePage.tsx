import { useState, useEffect } from "react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { useCompanyProfile } from "../hooks/useCompanyProfile"
import { useCompanyActions } from "../hooks/useCompanyActions"
import { CompanyProfileHealthCard } from "../components/CompanyProfileHealthCard"
import { UserPublishedCampaignsSection } from "@/features/public/components/UserPublishedCampaignsSection"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { ROUTES } from "@/config/routes"
import type { UpdateCompanyProfilePayload } from "../types/company.types"
import {
  Building2,
  Upload,
  Globe,
  Users,
  Sparkles,
  Loader2,
  Save,
  CheckCircle2,
  TrendingUp,
} from "lucide-react"

export function CompanyProfilePage() {
  const { isRTL, tl } = useTrilingual()
  const { data: profile, isLoading, error } = useCompanyProfile()
  const { updateProfileMutation, uploadLogoMutation } = useCompanyActions()

  const [formData, setFormData] = useState<UpdateCompanyProfilePayload>({
    arabicName: "",
    englishName: "",
    faedaName: "",
    commercialRegister: "",
    descriptionAr: "",
    descriptionEn: "",
    country: "المملكة العربية السعودية",
    state: "الرياض",
    englishAddress: "",
    companyType: "شركة مساهمة",
    companySize: "50-200 موظف",
    companyField: "تقنية المعلومات والبرمجيات",
    hrName: "",
    hrMobile: "",
    hrEmail: "",
    website: "",
    twitter: "",
    instagram: "",
    metrics: {
      numberOfProjects: 0,
      successRate: 0,
      profitPercentage: 0,
    },
  })

  const [saveSuccess, setSaveSuccess] = useState(false)

  useEffect(() => {
    if (profile) {
      setFormData({
        arabicName: profile.arabicName || "",
        englishName: profile.englishName || "",
        faedaName: profile.faedaName || "",
        commercialRegister: profile.commercialRegister || "",
        descriptionAr: profile.descriptionAr || "",
        descriptionEn: profile.descriptionEn || "",
        country: profile.country || "المملكة العربية السعودية",
        state: profile.state || "الرياض",
        englishAddress: profile.englishAddress || "",
        companyType: profile.companyType || "شركة مساهمة",
        companySize: profile.companySize || "50-200 موظف",
        companyField: profile.companyField || "تقنية المعلومات والبرمجيات",
        hrName: profile.hrName || "",
        hrMobile: profile.hrMobile || "",
        hrEmail: profile.hrEmail || "",
        website: profile.website || "",
        twitter: profile.twitter || "",
        instagram: profile.instagram || "",
        metrics: {
          numberOfProjects: profile.metrics?.numberOfProjects || 0,
          successRate: profile.metrics?.successRate || 0,
          profitPercentage: profile.metrics?.profitPercentage || 0,
        },
      })
    }
  }, [profile])

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await uploadLogoMutation.mutateAsync(e.target.files[0])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaveSuccess(false)
    await updateProfileMutation.mutateAsync(formData)
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 4000)
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          <span className="text-xs font-semibold">
            {tl("جاري تحميل بيانات المنشأة...", "Loading Company Profile...", "कंपनी प्रोफ़ाइल लोड हो रही है...")}
          </span>
        </div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="rounded-3xl border border-rose-500/20 bg-rose-500/10 p-8 text-center text-rose-400">
        <p className="text-sm font-bold">
          {tl(
            "تعذر تحميل بيانات ملف المنشأة. يرجى إعادة المحاولة.",
            "Failed to load company profile.",
            "कंपनी प्रोफ़ाइल लोड नहीं हो सकी। कृपया पुनः प्रयास करें।"
          )}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Page Header ──────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-white sm:text-2xl flex items-center gap-2">
            <Building2 className="h-7 w-7 text-emerald-400" />
            <span>{tl("الهوية المؤسسية وملف المنشأة", "Company Identity & Profile", "कंपनी पहचान और प्रोफ़ाइल")}</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {tl(
              "إدارة بيانات المنشأة، معلومات الموارد البشرية، ومعايير الشفافية والموثوقية",
              "Manage organization details, HR contacts, transparency metrics and brand identity",
              "संगठन विवरण, एचआर संपर्क, पारदर्शिता मीट्रिक और ब्रांड पहचान प्रबंधित करें"
            )}
          </p>
        </div>

        {saveSuccess && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold animate-fade-in">
            <CheckCircle2 className="h-4 w-4" />
            <span>{tl("تم حفظ وتحديث البيانات بنجاح", "Profile updated successfully", "प्रोफ़ाइल सफलतापूर्वक सहेजी गई")}</span>
          </div>
        )}
      </div>

      {/* ── Profile Completeness Health Card ─────────────────────────── */}
      <CompanyProfileHealthCard completeness={profile.completeness} isRtl={isRTL} />

      {/* ── Profile Form ─────────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 1. Logo & Brand Identity */}
        <div className="rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/90 p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#1E3B75]">
            <Sparkles className="h-5 w-5 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">
              {tl("شعار وهوية المنشأة", "Brand & Logo", "ब्रांड और लोगो")}
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative h-24 w-24 shrink-0 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold text-2xl overflow-hidden shadow-inner">
              {profile.logoUrl ? (
                <img
                  src={profile.logoUrl}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Building2 className="h-10 w-10" />
              )}

              {uploadLogoMutation.isPending && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
                </div>
              )}
            </div>

            <div className="space-y-2 text-center sm:text-start">
              <label
                htmlFor="company-logo-upload"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#091936] hover:bg-[#1E3B75] text-white text-xs font-bold cursor-pointer transition-colors shadow-sm"
              >
                <Upload className="h-4 w-4 text-emerald-400" />
                <span>{tl("رفع شعار جديد", "Upload New Logo", "नया लोगो अपलोड करें")}</span>
              </label>
              <input
                id="company-logo-upload"
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="hidden"
              />
              <p className="text-[11px] text-slate-400">
                {tl(
                  "يُفضل استخدام صورة مربعة واضحة بصيغة PNG أو JPG بحجم لا يتجاوز 5 ميغابايت",
                  "Square PNG/JPG recommended, max 5MB",
                  "चौकोर PNG/JPG अनुशंसित, अधिकतम 5MB"
                )}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Basic Company Information */}
        <div className="rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/90 p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#1E3B75]">
            <Building2 className="h-5 w-5 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">
              {tl("البيانات الأساسية للمنشأة", "Basic Organization Details", "बुनियादी कंपनी विवरण")}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("اسم المنشأة بالعربية *", "Company Arabic Name *", "कंपनी का अरबी नाम *")}
              </label>
              <input
                type="text"
                required
                value={formData.arabicName}
                onChange={(e) => setFormData({ ...formData, arabicName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("اسم المنشأة بالإنجليزية", "Company English Name", "कंपनी का अंग्रेज़ी नाम")}
              </label>
              <input
                type="text"
                value={formData.englishName}
                onChange={(e) => setFormData({ ...formData, englishName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("رقم السجل التجاري (CR)", "Commercial Registration (CR)", "वाणिज्यिक पंजीकरण (CR)")}
              </label>
              <input
                type="text"
                value={formData.commercialRegister || ""}
                onChange={(e) => setFormData({ ...formData, commercialRegister: e.target.value })}
                placeholder="1010XXXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("القطاع ومجال العمل", "Industry / Field", "उद्योग / क्षेत्र")}
              </label>
              <input
                type="text"
                value={formData.companyField}
                onChange={(e) => setFormData({ ...formData, companyField: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("حجم المنشأة", "Company Size", "कंपनी का आकार")}
              </label>
              <select
                value={formData.companySize}
                onChange={(e) => setFormData({ ...formData, companySize: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              >
                <option value="1-10 موظفين">{tl("1-10 موظفين (Startup)", "1-10 employees (Startup)", "1-10 कर्मचारी (Startup)")}</option>
                <option value="10-50 موظف">{tl("10-50 موظف (Small)", "10-50 employees (Small)", "10-50 कर्मचारी (Small)")}</option>
                <option value="50-200 موظف">{tl("50-200 موظف (Medium)", "50-200 employees (Medium)", "50-200 कर्मचारी (Medium)")}</option>
                <option value="200-500 موظف">{tl("200-500 موظف (Large)", "200-500 employees (Large)", "200-500 कर्मचारी (Large)")}</option>
                <option value="أكثر من 500 موظف">{tl("أكثر من 500 موظف (Enterprise)", "500+ employees (Enterprise)", "500+ कर्मचारी (Enterprise)")}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("الدولة", "Country", "देश")}
              </label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("المدينة / المنطقة", "City / State", "शहर / क्षेत्र")}
              </label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {tl("نبذة تعريفية عن المنشأة (بالعربية)", "About Company (Arabic)", "कंपनी के बारे में (अरबी)")}
            </label>
            <textarea
              rows={3}
              value={formData.descriptionAr}
              onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
              placeholder={tl("اكتب نبذة عن رؤية الشركة، مشاريعها، وثقافة العمل...", "About company...", "कंपनी का विज़न, प्रोजेक्ट और कार्य संस्कृति लिखें...")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* 3. HR Contact Details */}
        <div className="rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/90 p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#1E3B75]">
            <Users className="h-5 w-5 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">
              {tl("مسؤول الموارد البشرية والاستقطاب", "HR & Talent Acquisition Contact", "एचआर और भर्ती संपर्क")}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("اسم مسؤول التوظيف", "HR Representative Name", "एचआर प्रतिनिधि का नाम")}
              </label>
              <input
                type="text"
                value={formData.hrName}
                onChange={(e) => setFormData({ ...formData, hrName: e.target.value })}
                placeholder={tl("مثال: سارة الشمري", "e.g. Sarah", "जैसे: सारा")}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("البريد الإلكتروني للتوظيف", "HR Email", "एचआर ईमेल")}
              </label>
              <input
                type="email"
                value={formData.hrEmail}
                onChange={(e) => setFormData({ ...formData, hrEmail: e.target.value })}
                placeholder="careers@company.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("رقم الهاتف / التواصل", "HR Phone", "एचआर फ़ोन")}
              </label>
              <input
                type="tel"
                value={formData.hrMobile}
                onChange={(e) => setFormData({ ...formData, hrMobile: e.target.value })}
                placeholder="+966500000000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 4. Digital Presence */}
        <div className="rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/90 p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#1E3B75]">
            <Globe className="h-5 w-5 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">
              {tl("التواجد الرقمي والروابط", "Digital Presence & Social", "डिजिटल उपस्थिति और लिंक")}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("الموقع الإلكتروني", "Website URL", "वेबसाइट URL")}
              </label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                placeholder="https://company.sa"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("حساب منصة X (تويتر)", "X (Twitter) Handle", "X (Twitter) हैंडल")}
              </label>
              <input
                type="text"
                value={formData.twitter}
                onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                placeholder="@company"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("حساب إنستغرام", "Instagram", "इंस्टाग्राम")}
              </label>
              <input
                type="text"
                value={formData.instagram}
                onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                placeholder="@company"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 5. Honest Operational Metrics (Data Honesty) */}
        <div className="rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/90 p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#1E3B75]">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
            <div>
              <h2 className="text-sm font-bold text-white">
                {tl("مؤشرات الشفافية والأداء التشغيلي", "Operational Transparency Metrics", "पारदर्शिता और परिचालन मीट्रिक")}
              </h2>
              <p className="text-[11px] text-slate-400">
                {tl(
                  "يتم عرض هذه المؤشرات للمرشحين والفرق المهنية لتعزيز المصداقية دون أي تزييف",
                  "Displayed to candidates and squads for genuine employer transparency",
                  "विश्वसनीयता के लिए ये आंकड़े उम्मीदवारों और टीमों को दिखाए जाते हैं"
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("عدد المشاريع المنفذة", "Executed Projects", "पूर्ण प्रोजेक्ट्स")}
              </label>
              <input
                type="number"
                min={0}
                value={formData.metrics?.numberOfProjects || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    metrics: {
                      ...formData.metrics,
                      numberOfProjects: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("نسبة نجاح التسليم (%)", "Success Rate (%)", "सफलता दर (%)")}
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.1"
                value={formData.metrics?.successRate || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    metrics: {
                      ...formData.metrics,
                      successRate: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {tl("هامش النمو / الربحية (%)", "Growth / Profit Margin (%)", "विकास / लाभ मार्जिन (%)")}
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.1"
                value={formData.metrics?.profitPercentage || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    metrics: {
                      ...formData.metrics,
                      profitPercentage: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Submit action */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="submit"
            disabled={updateProfileMutation.isPending}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
          >
            {updateProfileMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{tl("حفظ وتحديث الملف المؤسسي", "Save Organization Profile", "कंपनी प्रोफ़ाइल सहेजें")}</span>
          </button>
        </div>
      </form>

      {/* Published Recruitment Campaigns Section */}
      <UserPublishedCampaignsSection userType="company" userId={profile?.id} />

      <ContinueJourneyStrip
        items={[
          { title: tl("لوحة الشركة", "Company Dashboard", "कंपनी डैशबोर्ड"), description: tl("متابعة الطلبات والمقابلات", "Pipeline & interviews", "पाइपलाइन और साक्षात्कार"), to: ROUTES.COMPANY.DASHBOARD },
          { title: tl("الوظائف", "Jobs", "नौकरियां"), description: tl("إدارة الشواغر والفرص", "Manage postings", "नौकरी पोस्टिंग प्रबंधित करें"), to: ROUTES.COMPANY.JOBS },
          { title: tl("الإعدادات", "Settings", "सेटिंग्स"), description: tl("إشعارات وخصوصية المنشأة", "Notifications & privacy", "सूचनाएं और गोपनीयता"), to: ROUTES.COMPANY.SETTINGS },
        ]}
      />
    </div>
  )
}
