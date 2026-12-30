import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Cloud, KeyRound, MailCheck } from "lucide-react";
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
import { supabase } from "@/lib/supabase";

function LovableMark({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 121 122"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id="lovable_mask" clipPathUnits="userSpaceOnUse">
          <path
            clipRule="evenodd"
            d="M36.0687 0C55.9888 0 72.1373 16.1551 72.1373 36.0835V49.7975H84.141C104.061 49.7975 120.21 65.9526 120.21 85.8809C120.21 105.809 104.061 121.964 84.141 121.964H0V36.0835C0 16.1551 16.1485 0 36.0687 0Z"
          />
        </clipPath>
        <radialGradient
          id="lovable_g0"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(141.41 0 0 141.23 52.74 65.10)"
        >
          <stop offset="0" stopColor="#4B73FF" />
          <stop offset="0.52" stopColor="#4B73FF" stopOpacity="0.62" />
          <stop offset="1" stopColor="#4B73FF" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="lovable_g1"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(164.25 0 0 141.23 61.67 20.55)"
        >
          <stop offset="0" stopColor="#FF66F4" />
          <stop offset="0.55" stopColor="#FF66F4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FF66F4" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="lovable_g2"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(120 0 0 120 22 24)"
        >
          <stop offset="0" stopColor="#FF0105" />
          <stop offset="0.6" stopColor="#FE7B02" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FE7B02" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath="url(#lovable_mask)">
        <rect width="121" height="122" fill="#4B73FF" />
        <rect width="121" height="122" fill="url(#lovable_g0)" />
        <rect width="121" height="122" fill="url(#lovable_g1)" />
        <rect width="121" height="122" fill="url(#lovable_g2)" />
      </g>
    </svg>
  );
}

export function AuthPage() {
  const navigate = useNavigate();
  const { theme } = useLearning();
  const [tab, setTab] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [signupSent, setSignupSent] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Vui lòng nhập email và mật khẩu.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        toast.error(
          error.message || "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.",
        );
        return;
      }
      toast.success("Đăng nhập thành công! Đang đồng bộ tiến độ học.");
      navigate("/");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || password.length < 6) {
      toast.error("Email hợp lệ và mật khẩu tối thiểu 6 ký tự là bắt buộc.");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: { display_name: displayName.trim() || email.split("@")[0] },
        },
      });
      if (error) {
        toast.error(error.message || "Không thể đăng ký tài khoản.");
        return;
      }
      if (data.session) {
        toast.success("Đăng ký thành công!");
        navigate("/");
      } else {
        setSignupSent(true);
        toast.success("Đã gửi email xác nhận! Vui lòng kiểm tra hộp thư.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Vui lòng nhập email tài khoản của bạn.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        toast.error(error.message || "Không thể gửi liên kết đặt lại mật khẩu.");
        return;
      }
      setResetSent(true);
      toast.success("Đã gửi liên kết đặt lại mật khẩu qua email.");
    } finally {
      setLoading(false);
    }
  }

  async function handleOAuth(provider: "google" | "lovable") {
    setLoading(true);
    try {
      if (provider === "google") {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: window.location.origin },
        });
        if (error) {
          toast.error("Không thể đăng nhập bằng Google.");
        }
      } else {
        // shortcut: Lovable OAuth popup relies on lovable.app /~oauth/initiate proxy, wire custom OAuth provider if self-hosting auth
        toast.error("Không thể đăng nhập bằng Lovable.");
      }
    } catch {
      toast.error(
        `Không thể đăng nhập bằng ${provider === "google" ? "Google" : "Lovable"}.`,
      );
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
            Đăng nhập để đồng bộ sổ tay từ vựng, lịch ôn Spaced Repetition và điểm thi
            thử trên mọi thiết bị.
          </p>
        </div>

        {signupSent ? (
          <div className="mt-6 rounded-2xl bg-mint/70 p-5 text-center">
            <MailCheck className="mx-auto h-8 w-8 text-mint-foreground" />
            <h2 className="mt-2 font-serif text-lg font-semibold text-mint-foreground">
              Kiểm tra hộp thư để xác nhận
            </h2>
            <p className="mt-1 text-sm text-mint-foreground/90">
              Chúng mình đã gửi liên kết kích hoạt đến <strong>{email}</strong>. Hãy
              nhấn vào liên kết trong email rồi đăng nhập nhé!
            </p>
            <Button
              className="mt-4 w-full"
              onClick={() => {
                setSignupSent(false);
                setTab("signin");
              }}
            >
              Quay lại đăng nhập
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-6 space-y-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => void handleOAuth("google")}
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

              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => void handleOAuth("lovable")}
                className="h-11 w-full justify-center gap-2.5 text-sm font-medium"
              >
                <LovableMark className="h-[18px] w-[18px]" />
                Tiếp tục với Lovable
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
                    <Label htmlFor="signup-pass">
                      Mật khẩu (tối thiểu 6 ký tự)
                    </Label>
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
                    Liên kết đặt lại mật khẩu đã được gửi tới{" "}
                    <strong>{email}</strong>. Hãy kiểm tra hộp thư nhé!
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
          </>
        )}

        <div className="mt-6 border-t border-border pt-4 text-center">
          <p className="mb-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Cloud className="h-3.5 w-3.5 text-primary" />
            Chưa muốn đăng ký? Bạn vẫn học đủ tính năng ngay trên trình duyệt.
          </p>
          <Button asChild variant="secondary" className="w-full">
            <Link to="/">Tiếp tục học ở Chế độ Khách</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [hasRecovery, setHasRecovery] = useState(false);
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.location.hash.includes("type=recovery")
    ) {
      setHasRecovery(true);
    }
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setHasRecovery(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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
      const { error } = await supabase.auth.updateUser({ password: newPass });
      if (error) {
        toast.error(error.message || "Không thể cập nhật mật khẩu.");
        return;
      }
      toast.success("Đặt lại mật khẩu thành công!");
      navigate("/");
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

        {hasRecovery ? (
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
