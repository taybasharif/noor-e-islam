import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { HomePage } from '@/pages/HomePage';
import { AboutPage } from '@/pages/AboutPage';
import { ContactPage } from '@/pages/ContactPage';
import { SourcesPage } from '@/pages/SourcesPage';
import { PrayersPage } from '@/pages/PrayersPage';
import { PrayerDetailPage } from '@/pages/PrayerDetailPage';
import { QuranPage } from '@/pages/QuranPage';
import { HadithPage } from '@/pages/HadithPage';
import { DuasPage } from '@/pages/DuasPage';
import { DroodPage } from '@/pages/DroodPage';
import { SpecialWorshipPage } from '@/pages/SpecialWorshipPage';
import { NamazPage } from '@/pages/NamazPage';
import { RamadanPage } from '@/pages/RamadanPage';
import { CalendarPage } from '@/pages/CalendarPage';
import { LearningPage } from '@/pages/LearningPage';
import { ArticlesPage } from '@/pages/ArticlesPage';
import { AdminPage } from '@/pages/AdminPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/prayers" element={<PrayersPage />} />
            <Route path="/prayers/:key" element={<PrayerDetailPage />} />
            <Route path="/quran" element={<QuranPage />} />
            <Route path="/quran/surah/:surahNumber" element={<QuranPage />} />
            <Route path="/quran/juz/:juzNumber" element={<QuranPage />} />
            <Route path="/hadith" element={<HadithPage />} />
            <Route path="/hadith/:id" element={<HadithPage />} />
            <Route path="/duas" element={<DuasPage />} />
            <Route path="/duas/:slug" element={<DuasPage />} />
            <Route path="/drood" element={<DroodPage />} />
            <Route path="/special-worship" element={<SpecialWorshipPage />} />
            <Route path="/namaz" element={<NamazPage />} />
            <Route path="/ramadan" element={<RamadanPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/learning" element={<LearningPage />} />
            <Route path="/articles" element={<ArticlesPage />} />
            <Route path="/articles/:slug" element={<ArticlesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/sources" element={<SourcesPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Layout>
      </AppProvider>
    </BrowserRouter>
  );
};

export default App;
