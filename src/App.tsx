import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell, NotFoundPage } from "@/components/AppShell";
import { DailyVocabGate } from "@/components/DailyVocabGate";
import { Toaster } from "@/components/ui/primitives";
import { LearningProvider } from "@/context/LearningContext";
import { DashboardPage } from "@/pages/DashboardPage";

const AiStudioPage = lazy(() =>
  import("@/pages/AiStudioPage").then((m) => ({ default: m.AiStudioPage })),
);
const AnalyticsPage = lazy(() =>
  import("@/pages/AnalyticsPage").then((m) => ({ default: m.AnalyticsPage })),
);
const AuthPage = lazy(() =>
  import("@/pages/AuthPage").then((m) => ({ default: m.AuthPage })),
);
const ResetPasswordPage = lazy(() =>
  import("@/pages/AuthPage").then((m) => ({ default: m.ResetPasswordPage })),
);
const DailyMixPage = lazy(() =>
  import("@/pages/DailyMixPage").then((m) => ({ default: m.DailyMixPage })),
);
const ErrorNotebookPage = lazy(() =>
  import("@/pages/ErrorNotebookPage").then((m) => ({ default: m.ErrorNotebookPage })),
);
const ExamLibraryPage = lazy(() =>
  import("@/pages/ExamLibraryPage").then((m) => ({ default: m.ExamLibraryPage })),
);
const ExamRunnerPage = lazy(() =>
  import("@/pages/ExamRunnerPage").then((m) => ({ default: m.ExamRunnerPage })),
);
const FlashcardsPage = lazy(() =>
  import("@/pages/FlashcardsPage").then((m) => ({ default: m.FlashcardsPage })),
);
const LearningPathPage = lazy(() =>
  import("@/pages/LearningPathPage").then((m) => ({ default: m.LearningPathPage })),
);
const PracticePage = lazy(() =>
  import("@/pages/PracticePage").then((m) => ({ default: m.PracticePage })),
);
const ReviewPage = lazy(() =>
  import("@/pages/ReviewPage").then((m) => ({ default: m.ReviewPage })),
);
const SynonymSprintPage = lazy(() =>
  import("@/pages/SynonymSprintPage").then((m) => ({ default: m.SynonymSprintPage })),
);
const VocabularyPage = lazy(() =>
  import("@/pages/VocabularyPage").then((m) => ({ default: m.VocabularyPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span>Đang tải trang...</span>
      </div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <LearningProvider>
        <AppShell>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/vocabulary" element={<VocabularyPage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/flashcards" element={<FlashcardsPage />} />
              <Route path="/review" element={<ReviewPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/learning-path" element={<LearningPathPage />} />
              <Route path="/exams" element={<ExamLibraryPage />} />
              <Route path="/exams/:id" element={<ExamRunnerPage />} />
              <Route path="/ai-studio" element={<AiStudioPage />} />
              <Route path="/error-notebook" element={<ErrorNotebookPage />} />
              <Route path="/daily-mix" element={<DailyMixPage />} />
              <Route path="/synonym-sprint" element={<SynonymSprintPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AppShell>
        <DailyVocabGate />
        <Toaster />
      </LearningProvider>
    </BrowserRouter>
  );
}
