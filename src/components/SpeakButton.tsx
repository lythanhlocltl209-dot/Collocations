import type { MouseEvent } from "react";
import { Volume2, Square } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  playCollocationAudio,
  useSpeechState,
  type AudioKind,
  type SpeechRate,
} from "@/lib/tts";
import { cn } from "@/lib/utils";

interface SpeakButtonProps {
  text: string;
  id?: string;
  kind?: AudioKind;
  rate?: SpeechRate;
  label?: string;
  ariaLabel?: string;
  size?: "icon" | "sm" | "xs";
  variant?: "ghost" | "secondary" | "outline";
  className?: string;
  stopPropagation?: boolean;
}

export function SpeakButton({
  text,
  id,
  kind = "expr",
  rate,
  label,
  ariaLabel = "Nghe phát âm",
  size = "icon",
  variant = "ghost",
  className,
  stopPropagation = false,
}: SpeakButtonProps) {
  const speech = useSpeechState();
  const itemKey = id ? `${kind}:${id}` : `${kind}:${text.trim()}`;
  const isActive = speech.isPlaying && speech.activeKey === itemKey;

  async function handleClick(e: MouseEvent<HTMLButtonElement>) {
    if (stopPropagation) e.stopPropagation();
    const res = await playCollocationAudio(text, {
      id,
      kind,
      rate,
      key: itemKey,
    });
    if (!res.ok && res.error) {
      toast.warning("Không phát được âm thanh", {
        description: res.error,
      });
    }
  }

  if (size === "xs") {
    return (
      <button
        type="button"
        onClick={(e) => void handleClick(e)}
        aria-label={isActive ? "Dừng phát âm" : ariaLabel}
        title={isActive ? "Đang phát — nhấn để dừng" : ariaLabel}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full p-1 transition-colors",
          isActive
            ? "bg-primary text-primary-foreground animate-pulse"
            : "text-muted-foreground hover:bg-lavender hover:text-primary",
          className,
        )}
      >
        {isActive ? (
          <Square className="h-3 w-3 fill-current" />
        ) : (
          <Volume2 className="h-3.5 w-3.5" />
        )}
      </button>
    );
  }

  return (
    <Button
      type="button"
      size={label ? "sm" : "icon"}
      variant={isActive ? "secondary" : variant}
      onClick={(e) => void handleClick(e)}
      aria-label={isActive ? "Dừng phát âm" : ariaLabel}
      title={isActive ? "Đang phát — nhấn để dừng" : ariaLabel}
      className={cn(
        isActive && "bg-primary/15 text-primary ring-1 ring-primary/40",
        label && "gap-1.5",
        className,
      )}
    >
      {isActive ? (
        <Volume2 className="h-4 w-4 animate-pulse text-primary" />
      ) : (
        <Volume2 className="h-4 w-4" />
      )}
      {label && <span>{isActive ? "Đang phát..." : label}</span>}
    </Button>
  );
}
