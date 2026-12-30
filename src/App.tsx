import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell, NotFoundPage } from "@/components/AppShell";
import { Toaster } from "@/components/ui/primitives";
import { LearningProvider } from "@/context/LearningContext";
import { AnalyticsPage } from "@/pages/AnalyticsPage";
import { AuthPage, ResetPasswordPage } from "@/pages/AuthPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { FlashcardsPage } from "@/pages/FlashcardsPage";
import { LearningPathPage } from "@/pages/LearningPathPage";
import { PracticePage } from "@/pages/PracticePage";
import { ReviewPage } from "@/pages/ReviewPage";
import { VocabularyPage } from "@/pages/VocabularyPage";

export function App() {
  return (
    <BrowserRouter>
      <LearningProvider>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/vocabulary" element={<VocabularyPage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/flashcards" element={<FlashcardsPage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/learning-path" element={<LearningPathPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppShell>
        <Toaster />
      </LearningProvider>
    </BrowserRouter>
  );
}
