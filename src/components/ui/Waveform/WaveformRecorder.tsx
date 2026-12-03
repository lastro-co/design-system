"use client";

import { useCallback } from "react";
import { MicIcon, PauseIcon, SendIcon, TrashIcon } from "@/components/icons.v2";
import { cn } from "@/lib/utils";
import { IconButton } from "../IconButton";
import { Spinner } from "../Spinner";
import { useWaveformRecorder } from "./hooks";
import {
  formatDuration,
  isDurationLimit,
  type WaveformRecorderProps,
} from "./types";

export function WaveformRecorder({
  config,
  className,
  autoStart = true,
  loading = false,
  maxDuration,
  onCancel,
  onMaxDurationReached,
  onSend,
  sendIcon,
  sendLabel = "Enviar áudio",
}: WaveformRecorderProps) {
  const {
    containerRef,
    recordingState,
    duration,
    pauseRecording,
    resumeRecording,
    stopRecording,
  } = useWaveformRecorder({
    config,
    autoStart,
    maxDuration,
    onMaxDurationReached,
    onRecordEnd: onSend,
    onError: () => {
      onCancel();
    },
  });

  const handlePauseResume = useCallback(() => {
    if (recordingState === "recording") {
      pauseRecording();
    } else if (recordingState === "paused") {
      resumeRecording();
    }
  }, [recordingState, pauseRecording, resumeRecording]);

  const handleDelete = useCallback(() => {
    stopRecording();
    onCancel();
  }, [stopRecording, onCancel]);

  const handleSend = useCallback(() => {
    stopRecording();
  }, [stopRecording]);

  const isRecording = recordingState === "recording";
  const isPaused = recordingState === "paused";
  const timerLabel = isDurationLimit(maxDuration)
    ? `${formatDuration(duration)} / ${formatDuration(maxDuration)}`
    : formatDuration(duration);

  return (
    <div className={cn("flex flex-1 items-center gap-2", className)}>
      <IconButton
        aria-label="Excluir gravação"
        className="size-[36px] hover:border-none"
        disabled={loading}
        onClick={handleDelete}
        shape="circular"
        size="small"
        variant="ghost"
      >
        <TrashIcon
          className={cn(
            "transition-all duration-200 ease-out",
            "text-gray-600",
            loading ? "cursor-not-allowed" : "cursor-pointer hover:text-red-600"
          )}
        />
      </IconButton>

      <div className="flex flex-1 items-center gap-2">
        <div className="min-w-0 flex-1" ref={containerRef} />

        <span className="min-w-[40px] shrink-0 text-right font-mono text-gray-600 text-sm">
          {timerLabel}
        </span>
      </div>

      <IconButton
        aria-label={isRecording ? "Pausar" : "Continuar gravação"}
        className="size-[36px]"
        disabled={loading}
        onClick={handlePauseResume}
        shape="circular"
        size="small"
        variant="outline"
      >
        {isRecording ? (
          <PauseIcon
            className={cn(
              "transition-all duration-200 ease-out",
              "text-purple-800",
              loading ? "cursor-not-allowed" : "cursor-pointer"
            )}
            fill="currentColor"
          />
        ) : (
          <MicIcon
            className={cn(
              "transition-all duration-200 ease-out",
              "text-purple-800",
              loading ? "cursor-not-allowed" : "cursor-pointer"
            )}
          />
        )}
      </IconButton>

      <IconButton
        aria-label={sendLabel}
        className="size-[36px]"
        disabled={loading || (!isRecording && !isPaused)}
        onClick={handleSend}
        shape="circular"
        size="small"
        variant="default"
      >
        {loading ? (
          <Spinner color="purple-800" size="md" />
        ) : (
          (sendIcon ?? (
            <SendIcon className="cursor-pointer text-white transition-all duration-200 ease-out" />
          ))
        )}
      </IconButton>
    </div>
  );
}
