import { useEffect, useState } from "react";
import { Download, Share, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/overlays";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt: () => Promise<void>;
}

function isRunningStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

function isIosDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) && !(window as { MSStream?: unknown }).MSStream;
}

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    setInstalled(isRunningStandalone());
    setIsIos(isIosDevice());

    function handleBeforeInstall(e: Event) {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    }

    function handleAppInstalled() {
      setInstalled(true);
      setDeferredPrompt(null);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (installed) return null;
  if (!deferredPrompt && !isIos) return null;

  async function handleClick() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    if (isIos) {
      setIosGuideOpen(true);
    }
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className={
          compact
            ? "h-11 gap-1.5 px-2.5 sm:h-8"
            : "h-9 w-full justify-start gap-2"
        }
        onClick={() => void handleClick()}
        aria-label="Cài đặt ứng dụng"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span className={compact ? "hidden md:inline" : ""}>Cài ứng dụng</span>
      </Button>

      <Dialog open={iosGuideOpen} onOpenChange={setIosGuideOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">
              Cài Collocation Master lên iPhone / iPad
            </DialogTitle>
            <DialogDescription>
              Mở toàn màn hình và ôn collocation ngay cả khi mất mạng.
            </DialogDescription>
          </DialogHeader>
          <ol className="space-y-3 text-sm text-foreground">
            <li className="flex items-start gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lavender text-xs font-bold text-primary">
                1
              </span>
              <span>
                Bấm nút{" "}
                <span className="inline-flex items-center gap-1 font-semibold">
                  Chia sẻ <Share className="h-3.5 w-3.5" />
                </span>{" "}
                trên thanh công cụ Safari.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lavender text-xs font-bold text-primary">
                2
              </span>
              <span>
                Chọn <strong>Thêm vào Màn hình chính</strong> (Add to Home Screen).
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lavender text-xs font-bold text-primary">
                3
              </span>
              <span>
                Bấm <strong>Thêm</strong> để hoàn tất cài đặt.
              </span>
            </li>
          </ol>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function OfflineIndicator() {
  const [online, setOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 border-b border-blush-foreground/20 bg-blush px-4 py-1.5 text-xs font-medium text-blush-foreground"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>
        Đang học ngoại tuyến — Flashcard, kho đề và dữ liệu cục bộ vẫn dùng bình thường.
      </span>
    </div>
  );
}
