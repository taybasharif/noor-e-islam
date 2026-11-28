import React, { useMemo, useState } from 'react';
import { MapPin, Plus, Search, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export const CitySelectorModal: React.FC = () => {
  const {
    lang,
    t,
    cities,
    selectedCity,
    selectCity,
    addCustomCity,
    cityModalOpen,
    setCityModalOpen,
  } = useApp();

  const [query, setQuery] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customLat, setCustomLat] = useState('');
  const [customLng, setCustomLng] = useState('');
  const [customError, setCustomError] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter(
      (c) =>
        c.nameUr.toLowerCase().includes(q) ||
        c.nameAr.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.provinceUr.toLowerCase().includes(q) ||
        c.provinceAr.toLowerCase().includes(q)
    );
  }, [cities, query]);

  if (!cityModalOpen) return null;

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomError('');
    const lat = Number(customLat);
    const lng = Number(customLng);
    if (!customName.trim() || Number.isNaN(lat) || Number.isNaN(lng)) {
      setCustomError(
        lang === 'ar'
          ? 'يرجى إدخال اسم المدينة وخطي العرض والطول بشكل صحيح.'
          : 'براہِ کرم شہر کا نام اور درست عرض و طولِ بلد درج کریں۔'
      );
      return;
    }
    setSaving(true);
    const res = await addCustomCity({
      nameUr: customName.trim(),
      nameAr: customName.trim(),
      latitude: lat,
      longitude: lng,
    });
    setSaving(false);
    if (res.error) {
      setCustomError(res.error);
      return;
    }
    setCustomName('');
    setCustomLat('');
    setCustomLng('');
    setShowCustomForm(false);
    setCityModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="noor-card relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-2 border-[#C9A23F]">
        <div className="flex items-center justify-between border-b border-[#C9A23F]/30 bg-[#062E24] px-5 py-4 text-[#FAF6EC]">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-5 w-5 text-[#E6C875]" />
            <h2 className="text-lg font-bold text-[#E6C875]">{t.common.selectCity}</h2>
          </div>
          <button
            type="button"
            onClick={() => setCityModalOpen(false)}
            className="rounded-lg p-1.5 text-[#FAF6EC]/80 hover:bg-white/10 hover:text-white"
            aria-label={t.common.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-[#C9A23F]/20 bg-[#F6ECCB]/40 px-5 py-3 text-xs font-medium text-[#062E24]">
          {t.common.pakistanOnlyNotice}
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7B2C]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.common.searchCityPlaceholder}
              className="w-full rounded-xl border border-[#C9A23F]/50 bg-white py-2.5 pr-10 pl-4 text-sm text-[#0B0E0D] focus:border-[#062E24] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {filteredCities.map((city) => {
              const isSelected = city.id === selectedCity.id;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => {
                    selectCity(city);
                    setCityModalOpen(false);
                  }}
                  className={`flex flex-col items-start rounded-xl border p-3 text-right transition ${
                    isSelected
                      ? 'border-[#9A7B2C] bg-[#062E24] text-[#FAF6EC] shadow-md'
                      : 'border-[#C9A23F]/35 bg-white text-[#0B0E0D] hover:border-[#9A7B2C] hover:bg-[#FAF6EC]'
                  }`}
                >
                  <span className={`text-sm font-bold ${isSelected ? 'text-[#E6C875]' : 'text-[#062E24]'}`}>
                    {lang === 'ar' ? city.nameAr : city.nameUr}
                  </span>
                  <span className={`text-xs ${isSelected ? 'text-[#FAF6EC]/80' : 'text-[#0B0E0D]/65'}`}>
                    {lang === 'ar' ? city.provinceAr : city.provinceUr}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredCities.length === 0 && (
            <p className="py-4 text-center text-sm text-[#0B0E0D]/70">
              {lang === 'ar'
                ? 'لم يتم العثور على مدينة مطابقة. يمكنك إضافتها أدناه.'
                : 'کوئی شہر نہیں ملا۔ آپ نیچے نیا پاکستانی مقام شامل کر سکتے ہیں۔'}
            </p>
          )}

          <div className="border-t border-[#C9A23F]/30 pt-4">
            <button
              type="button"
              onClick={() => setShowCustomForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#9A7B2C] bg-[#FAF6EC] px-4 py-2 text-xs font-bold text-[#062E24] hover:bg-[#E6C875]/30"
            >
              <Plus className="h-4 w-4 text-[#9A7B2C]" />
              <span>{t.common.customCityTitle}</span>
            </button>

            {showCustomForm && (
              <form onSubmit={handleCustomSubmit} className="mt-4 space-y-3 rounded-xl border border-[#C9A23F]/40 bg-[#FAF6EC] p-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#062E24]">
                    {t.common.cityNameLabel}
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder={lang === 'ar' ? 'مثال: كمالية' : 'مثال: کمالیہ'}
                    className="w-full rounded-lg border border-[#C9A23F]/50 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#062E24]">
                      {t.common.latitudeLabel}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={customLat}
                      onChange={(e) => setCustomLat(e.target.value)}
                      placeholder="30.7270"
                      dir="ltr"
                      className="w-full rounded-lg border border-[#C9A23F]/50 bg-white px-3 py-2 text-sm text-left"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#062E24]">
                      {t.common.longitudeLabel}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={customLng}
                      onChange={(e) => setCustomLng(e.target.value)}
                      placeholder="72.6460"
                      dir="ltr"
                      className="w-full rounded-lg border border-[#C9A23F]/50 bg-white px-3 py-2 text-sm text-left"
                    />
                  </div>
                </div>
                {customError && (
                  <p className="text-xs font-medium text-red-700">{customError}</p>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#062E24] px-5 py-2 text-xs font-bold text-[#E6C875] hover:bg-[#0B3B2E] disabled:opacity-50"
                >
                  {saving ? t.common.loading : t.common.addCityBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
