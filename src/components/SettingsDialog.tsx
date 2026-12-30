import { useEffect, useState } from "react";
import { Cloud, CloudOff, Download, Settings2, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/overlays";
import { Label, Switch } from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import { SAMPLE_EXAM_2026 } from "@/data/sample-exam-2026";
import { loadUserExamsAsync } from "@/lib/exam-storage";
import { exportFullBackupJson } from "@/lib/json-validators";
import { loadSettings, subscribeSettings, updateSettings } from "@/lib/settings";
import { getSpeechState, setSpeechRate } from "@/lib/tts";

export function SettingsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { isCloudEnabled, user, customCollocations } = useLearning();
  const [settings, setSettings] = useState(() => loadSettings());
  const [rate, setRate] = useState<0.8 | 1.0>(() => getSpeechState().rate);

  useEffect(() => subscribeSettings(() => setSettings(loadSettings())), []);

  async function handleExportBackup() {
    const customExams = (await loadUserExamsAsync()).filter(
      (e) => e.id !== SAMPLE_EXAM_2026.id,
    );
    exportFullBackupJson({ exams: customExams, customCollocations });
    toast.success("Đã xuất tệp sao lưu JSON tổng.");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif text-xl">
            <Settings2 className="h-5 w-5 text-primary" />
            Cài đặt học tập
          </DialogTitle>
          <DialogDescription>
            Tùy chỉnh Cổng mở khóa từ vựng đầu ngày, tốc độ phát âm và sao lưu dữ liệu.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Daily Vocab Gate */}
          <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label htmlFor="gate-toggle" className="text-sm font-semibold">
                  Cổng mở khóa từ vựng đầu ngày
                </Label>
                <p className="text-xs text-muted-foreground">
                  Yêu cầu ôn lại từ đã học hôm trước khi mở web vào ngày mới.
                </p>
              </div>
              <Switch
                id="gate-toggle"
                checked={settings.gateEnabled}
                onCheckedChange={(checked) => {
                  updateSettings({ gateEnabled: checked });
                  toast.success(
                    checked
                      ? "Đã bật Cổng mở khóa đầu ngày."
                      : "Đã tắt Cổng mở khóa đầu ngày.",
                  );
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-3">
              <span className="text-xs font-medium text-foreground">
                Số từ tối thiểu cần vượt qua
              </span>
              <div className="flex items-center gap-1.5">
                {[3, 5, 7, 10].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => updateSettings({ gateMinWords: num })}
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                      settings.gateMinWords === num
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Speech Rate */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-4">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">Tốc độ phát âm</p>
                <p className="text-xs text-muted-foreground">Áp dụng cho Hybrid Audio</p>
              </div>
            </div>
            <div className="flex gap-1.5">
              {([0.8, 1.0] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setSpeechRate(r);
                    setRate(r);
                  }}
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                    rate === r
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground"
                  }`}
                >
                  {r.toFixed(1)}x
                </button>
              ))}
            </div>
          </div>

          {/* Cloud Sync Status */}
          <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-4 text-xs">
            {isCloudEnabled && user ? (
              <>
                <Cloud className="h-4 w-4 shrink-0 text-mint-foreground" />
                <div>
                  <p className="font-semibold text-foreground">
                    Đang đồng bộ Firebase Firestore
                  </p>
                  <p className="text-muted-foreground">{user.email || user.uid}</p>
                </div>
              </>
            ) : (
              <>
                <CloudOff className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="font-semibold text-foreground">
                    Chế độ Khách (IndexedDB cục bộ)
                  </p>
                  <p className="text-muted-foreground">
                    {isCloudEnabled
                      ? "Đăng nhập ở mục Tài khoản để đồng bộ đa thiết bị."
                      : "Chưa gắn biến môi trường VITE_FIREBASE_* — dữ liệu vẫn lưu an toàn trên trình duyệt."}
                  </p>
                </div>
              </>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full gap-1.5"
            onClick={() => void handleExportBackup()}
          >
            <Download className="h-4 w-4" /> Xuất sao lưu JSON toàn bộ dữ liệu
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
