import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  BrainCircuit,
  ChartColumn,
  House,
  Layers,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Route as RouteIcon,
  Search,
  Sun,
  Target,
  Trophy,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLearning } from "@/context/LearningContext";

interface NavItem {
  key: string;
  to: string;
  label: string;
  tab?: string;
  icon: LucideIcon;
  exam?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { key: "home", to: "/", label: "Bảng điều khiển", tab: "Trang chủ", icon: House },
  {
    key: "vocab",
    to: "/vocabulary",
    label: "Thư viện từ vựng",
    tab: "Từ vựng",
    icon: BookOpen,
  },
  {
    key: "exam",
    to: "/practice",
    label: "Thi thử THPTQG",
    tab: "Thi thử",
    icon: Trophy,
    exam: true,
  },
  {
    key: "flash",
    to: "/flashcards",
    label: "Flashcard",
    tab: "Flashcard",
    icon: Layers,
  },
  {
    key: "practice",
    to: "/practice",
    label: "Luyện tập",
    tab: "Luyện tập",
    icon: Target,
  },
  { key: "review", to: "/review", label: "Ôn tập thông minh", icon: BrainCircuit },
  {
    key: "analytics",
    to: "/analytics",
    label: "Phân tích tiến độ",
    icon: ChartColumn,
  },
  { key: "path", to: "/learning-path", label: "Lộ trình học", icon: RouteIcon },
];

const STANDALONE_PATHS = ["/auth", "/reset-password"];

const ROUTE_TITLES: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Bảng điều khiển — Collocation Master",
    description:
      "Theo dõi mục tiêu học mỗi ngày, chuỗi ngày học và cụm từ nổi bật để luyện collocation THPTQG.",
  },
  "/vocabulary": {
    title: "Thư viện 300+ Collocation THPTQG — Collocation Master",
    description:
      "Tra cứu hơn 300 cụm từ B2–C1 thuộc 16 chủ đề THPTQG, lọc theo độ khó, nghe phát âm và thêm từ cá nhân.",
  },
  "/practice": {
    title: "7 Chế độ Luyện tập & Thi thử THPTQG — Collocation Master",
    description:
      "Luyện tập trắc nghiệm, điền khuyết, nối đồng nghĩa, dịch Việt-Anh, đọc ngữ cảnh, tìm lỗi sai và thi thử THPTQG 20 câu bấm giờ.",
  },
  "/flashcards": {
    title: "Thẻ ghi nhớ Flashcard & Leitner SRS — Collocation Master",
    description:
      "Học collocation bằng thẻ lật thông minh áp dụng lặp lại ngắt quãng Leitner và điều hướng bàn phím.",
  },
  "/review": {
    title: "Ôn tập thông minh & Từ yếu — Collocation Master",
    description:
      "Theo dõi các cụm từ hay sai, đến hạn lặp lại ngắt quãng Leitner và củng cố từ vựng yếu trước kỳ thi THPTQG.",
  },
  "/analytics": {
    title: "Phân tích tiến độ & Huy hiệu — Collocation Master",
    description:
      "Theo dõi số cụm từ đã học, độ chính xác theo 16 chủ đề, biểu đồ tuần/tháng, điểm thi thử và huy hiệu thành tích.",
  },
  "/learning-path": {
    title: "Lộ trình 5 Cấp độ THPTQG — Collocation Master",
    description:
      "Chinh phục collocation theo 5 cấp độ từ nền tảng B2, bẫy đồng nghĩa THPTQG đến vận dụng C1+ nâng cao.",
  },
  "/auth": {
    title: "Đăng nhập & Đồng bộ — Collocation Master",
    description:
      "Đăng nhập để đồng bộ tiến độ học Collocation THPTQG lên đám mây hoặc tiếp tục ở chế độ Khách.",
  },
  "/reset-password": {
    title: "Đặt lại mật khẩu — Collocation Master",
    description: "Tạo mật khẩu mới cho tài khoản Collocation Master của bạn.",
  },
};

function useIsNavActive() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const isExam =
    pathname === "/practice" && searchParams.get("mode") === "exam_simulation";
  return (item: NavItem) => {
    if (item.exam) return isExam;
    if (item.to === "/") return pathname === "/";
    if (item.to === "/practice") return pathname === "/practice" && !isExam;
    return pathname.startsWith(item.to);
  };
}

function NavLinkItem({
  item,
  className,
  onClick,
  children,
}: {
  item: NavItem;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const href = item.exam ? "/practice?mode=exam_simulation" : item.to;
  return (
    <Link to={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

function TopHeader({ onMenu }: { onMenu: () => void }) {
  const { collocations, theme, toggleTheme, user, signOut } = useLearning();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return collocations
      .filter(
        (c) =>
          c.expression.toLowerCase().includes(q) ||
          c.vietnamese_meaning.toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [query, collocations]);

  function submitSearch(term: string) {
    setQuery("");
    setFocused(false);
    navigate(`/vocabulary?q=${encodeURIComponent(term)}`);
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur-md sm:gap-3 sm:px-6">
      <button
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg lg:hidden"
        aria-label="Mở menu"
        onClick={onMenu}
      >
        <Menu className="h-5 w-5" />
      </button>

      <form
        className="relative min-w-0 max-w-md flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = query.trim();
          if (trimmed) submitSearch(trimmed);
        }}
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Tìm cụm từ"
          type="search"
          enterKeyHint="search"
          placeholder="Tìm cụm từ hoặc nghĩa..."
          className="h-11 pl-9 text-base sm:h-9 sm:text-sm"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
        />
        {focused && suggestions.length > 0 && (
          <ul className="absolute left-0 right-0 top-12 overflow-hidden rounded-lg border border-border bg-popover shadow-lg sm:top-11">
            {suggestions.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="block min-h-12 w-full px-3 py-2 text-left hover:bg-lavender"
                  onClick={() => submitSearch(item.expression)}
                >
                  <span className="font-medium">{item.expression}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {item.vietnamese_meaning}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>

      <div className="ml-auto flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 sm:h-9 sm:w-9"
          aria-label="Đổi giao diện Sáng/Tối"
          onClick={toggleTheme}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        {user ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-11 sm:h-8"
            onClick={() => void signOut()}
          >
            <LogOut className="h-4 w-4" />{" "}
            <span className="hidden sm:inline">Đăng xuất</span>
          </Button>
        ) : (
          <Button asChild size="sm" className="h-11 sm:h-8">
            <Link to="/auth" aria-label="Đăng nhập">
              <LogIn className="h-4 w-4" />{" "}
              <span className="hidden sm:inline">Đăng nhập</span>
            </Link>
          </Button>
        )}
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isActive = useIsNavActive();

  useEffect(() => {
    const meta = ROUTE_TITLES[pathname] ?? {
      title: "Collocation Master — Luyện collocation THPTQG",
      description:
        "Học hơn 300 cụm từ B2–C1 cho kỳ thi THPTQG với flashcard, luyện tập và ôn tập thông minh.",
    };
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute("content", meta.description);
  }, [pathname]);

  if (STANDALONE_PATHS.includes(pathname)) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-card transition-transform lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link
            to="/"
            className="font-heading text-xl font-bold text-primary"
            onClick={() => setDrawerOpen(false)}
          >
            Collocation Master
          </Link>
          <button
            className="flex h-11 w-11 items-center justify-center lg:hidden"
            aria-label="Đóng menu"
            onClick={() => setDrawerOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <NavLinkItem
                key={item.key}
                item={item}
                onClick={() => setDrawerOpen(false)}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-lavender hover:text-lavender-foreground ${
                  active ? "bg-lavender text-lavender-foreground" : "text-muted-foreground"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${item.exam ? "text-primary" : ""}`}
                />
                {item.label}
              </NavLinkItem>
            );
          })}
        </nav>
      </aside>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/30 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <div className="lg:pl-64">
        <TopHeader onMenu={() => setDrawerOpen(true)} />
        <main className="mx-auto max-w-6xl px-4 pt-5 pb-[calc(6rem_+_env(safe-area-inset-bottom))] sm:px-6 lg:py-6">
          {children}
        </main>
      </div>

      <nav
        aria-label="Điều hướng nhanh"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {NAV_ITEMS.filter((item) => item.tab).map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <li key={item.key}>
                <NavLinkItem
                  item={item}
                  className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                    active ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {item.exam ? (
                    <span
                      className={`-mt-5 flex h-12 w-12 items-center justify-center rounded-full border-4 border-card shadow-md ${
                        active
                          ? "bg-primary text-primary-foreground"
                          : "bg-lavender text-primary"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                  ) : (
                    <span
                      className={`flex h-7 w-12 items-center justify-center rounded-full ${
                        active ? "bg-lavender" : ""
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                  )}
                  <span className={item.exam ? "font-semibold" : ""}>{item.tab}</span>
                </NavLinkItem>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Không tìm thấy trang
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Trang bạn tìm không tồn tại hoặc đã được di chuyển.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
