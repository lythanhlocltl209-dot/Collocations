import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile as updateFirebaseProfile,
} from "firebase/auth";
import { BookOpen, Cloud, CloudOff, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import { auth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";

function friendlyFirebaseAuthError(err: any): string {
  const code = String(err?.code ?? "");
  switch (code) {
    case "auth/invalid-email":
      return "Địa chỉ email không hợp lệ.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại.";
    case "auth/email-already-in-use":
      return "Email này đã được đăng ký trước đó.";
    case "auth/weak-password":
      return "Mật khẩu quá yếu (tối thiểu 6 ký tự).";
    case "auth/popup-closed-by-user":
      return "Bạn đã đóng cửa sổ đăng nhập Google.";
    case "auth/too-many-requests":
      return "Quá nhiều lần thử. Vui lòng đợi ít phút rồi thử lại.";
    case "auth/operation-not-allowed":
      return "Phương thức đăng nhập này chưa được bật trong Firebase Console.";
    default:
      return err?.message || "Đăng nhập thất bại. Vui lòng thử lại.";
  }
}

export function AuthPage() {
  const navigate = useNavigate();
  const { theme } = useLearning();
  const [tab, setTab] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!auth) {
      toast.info(
        "Chưa cấu hình Firebase. Bạn có thể học ngay ở Chế độ Khách (lưu cục bộ).",
      );
      return;
    }
    if (!email.trim() || !password) {
      toast.error("Vui lòng nhập email và mật khẩu.");
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      toast.success("Đăng nhập thành công! Đang đồng bộ tiến độ từ Firestore.");
      navigate("/");
    } catch (err) {
      toast.error(friendlyFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (!auth) return;
    if (!email.trim() || password.length < 6) {
      toast.error("Email hợp lệ và mật khẩu tối thiểu 6 ký tự là bắt buộc.");
      return;
    }
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const name = displayName.trim() || email.split("@")[0];
      if (name) {
        await updateFirebaseProfile(cred.user, { displayName: name });
      }
      toast.success("Tạo tài khoản thành công! Dữ liệu sẽ tự động đồng bộ lên Firebase.");
      navigate("/");
    } catch (err) {
      toast.error(friendlyFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    if (!auth) return;
    if (!email.trim()) {
      toast.error("Vui lòng nhập email tài khoản của bạn.");
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSent(true);
      toast.success("Đã gửi liên kết đặt lại mật khẩu qua email.");
    } catch (err) {
      toast.error(friendlyFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    if (!auth) return;
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success("Đăng nhập Google thành công! Đang đồng bộ tiến độ học.");
      navigate("/");
    } catch (err) {
      toast.error(friendlyFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="academic-card overflow-hidden p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender text-primary">
            <BookOpen className="h-6 w-6" />
          </div>
          <h1 className="mt-3 font-serif text-2xl font-bold text-foreground">
            Collocation Master
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Đăng nhập bằng Google hoặc Email để đồng bộ tiến độ SRS, Kho đề JSON,
            Sổ tay lỗi sai và nhật ký từ đã học lên Firebase Firestore.
          </p>
        </div>

        {!isFirebaseConfigured ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-border bg-muted/40 p-5 text-center">
            <CloudOff className="mx-auto h-8 w-8 text-muted-foreground" />
            <div>
              <h2 className="font-serif text-lg font-semibold text-foreground">
                Đang chạy Chế độ Khách (IndexedDB cục bộ)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Ứng dụng chưa gắn các biến môi trường{" "}
                <code className="rounded bg-muted px-1 py-0.5">VITE_FIREBASE_*</code>.
                Toàn bộ tiến độ Flashcard, SRS, Kho đề JSON 2026, Sổ tay lỗi sai và
                nhật ký từ đã học vẫn được lưu an toàn ngay trên trình duyệt.
              </p>
            </div>
            <Button asChild className="w-full">
              <Link to="/">Tiếp tục học ngay</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-6 space-y-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => void handleGoogleSignIn()}
                className={`h-11 w-full justify-center gap-2.5 px-3 text-sm font-medium ${
                  theme === "dark"
                    ? "border-[#8E918F] bg-[#131314] text-[#E3E3E3] hover:bg-[#1E1F20]"
                    : "border-[#747775] bg-[#FFFFFF] text-[#1F1F1F] hover:bg-[#F8F9FA]"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px] shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                Tiếp tục với Google
              </Button>
            </div>

            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <div className="h-px flex-1 bg-border" />
              <span>hoặc dùng Email</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Đăng nhập</TabsTrigger>
                <TabsTrigger value="signup">Đăng ký</TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="mt-4">
                <form onSubmit={handleSignIn} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="signin-email">Email</Label>
                    <Input
                      id="signin-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="hocvien@example.com"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="signin-pass">Mật khẩu</Label>
                      <button
                        type="button"
                        onClick={() => setTab("forgot")}
                        className="text-xs text-primary hover:underline"
                      >
                        Quên mật khẩu?
                      </button>
                    </div>
                    <Input
                      id="signin-pass"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Đang xử lý..." : "Đăng nhập"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="mt-4">
                <form onSubmit={handleSignUp} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-name">Tên hiển thị</Label>
                    <Input
                      id="signup-name"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="vd: Minh Anh 12A1"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="hocvien@example.com"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-pass">Mật khẩu (tối thiểu 6 ký tự)</Label>
                    <Input
                      id="signup-pass"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={6}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Đang tạo tài khoản..." : "Tạo tài khoản miễn phí"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="forgot" className="mt-4">
                {resetSent ? (
                  <div className="rounded-xl bg-lavender/70 p-4 text-center text-sm text-lavender-foreground">
                    Liên kết đặt lại mật khẩu đã được gửi tới <strong>{email}</strong>.
                    Hãy kiểm tra hộp thư nhé!
                  </div>
                ) : (
                  <form onSubmit={handleForgot} className="space-y-3.5">
                    <div className="space-y-1.5">
                      <Label htmlFor="forgot-email">Nhập email đã đăng ký</Label>
                      <Input
                        id="forgot-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="hocvien@example.com"
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      Gửi liên kết đặt lại mật khẩu
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full"
                      onClick={() => setTab("signin")}
                    >
                      Quay lại đăng nhập
                    </Button>
                  </form>
                )}
              </TabsContent>
            </Tabs>

            <div className="mt-6 border-t border-border pt-4 text-center">
              <p className="mb-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <Cloud className="h-3.5 w-3.5 text-primary" />
                Chưa muốn đăng ký? Bạn vẫn học đủ tính năng ngay trên trình duyệt.
              </p>
              <Button asChild variant="secondary" className="w-full">
                <Link to="/">Tiếp tục học ở Chế độ Khách</Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const params =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const oobCode = params?.get("oobCode") ?? "";
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!auth || !oobCode) {
      toast.error("Liên kết đặt lại mật khẩu không hợp lệ hoặc thiếu cấu hình Firebase.");
      return;
    }
    if (newPass.length < 6) {
      toast.error("Mật khẩu mới cần ít nhất 6 ký tự.");
      return;
    }
    if (newPass !== confirmPass) {
      toast.error("Mật khẩu xác nhận không khớp.");
      return;
    }
    setSaving(true);
    try {
      await confirmPasswordReset(auth, oobCode, newPass);
      toast.success("Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.");
      navigate("/auth");
    } catch (err) {
      toast.error(friendlyFirebaseAuthError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="academic-card p-6 sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender text-primary">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="mt-3 text-center font-serif text-2xl font-bold text-foreground">
          Đặt lại mật khẩu
        </h1>

        {oobCode && auth ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-pass">Mật khẩu mới</Label>
              <Input
                id="new-pass"
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                minLength={6}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-pass">Xác nhận mật khẩu mới</Label>
              <Input
                id="confirm-pass"
                type="password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                minLength={6}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? "Đang cập nhật..." : "Lưu mật khẩu mới"}
            </Button>
          </form>
        ) : (
          <div className="mt-5 space-y-4 text-center text-sm text-muted-foreground">
            <p>
              Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu
              liên kết mới từ trang Đăng nhập.
            </p>
            <Button asChild className="w-full">
              <Link to="/auth">Đi tới trang Đăng nhập</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
