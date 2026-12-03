"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WaveformConfig } from "../types";
import { DEFAULT_WAVEFORM_CONFIG, isDurationLimit } from "../types";
import { getBestAudioMimeType } from "../utils";

type RecordingState = "idle" | "recording" | "paused";

const MS_PER_SECOND = 1000;

interface UseWaveformRecorderOptions {
  config?: WaveformConfig;
  autoStart?: boolean;
  maxDuration?: number;
  onMaxDurationReached?: () => void;
  onRecordEnd?: (blob: Blob) => void;
  onError?: (error: Error) => void;
}

interface UseWaveformRecorderReturn {
  containerRef: React.RefObject<HTMLDivElement | null>;
  recordingState: RecordingState;
  duration: number;
  startRecording: () => Promise<void>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => void;
  destroy: () => void;
}

/**
 * Tears down the RecordPlugin without wavesurfer closing the mic AudioContext
 * twice.
 *
 * `RecordPlugin.startMic()` registers the same `onDestroy` callback (which
 * calls `audioContext.close()`) in two places: a one-shot `"destroy"` listener
 * and `this.micStream`. `BasePlugin.destroy()` emits `"destroy"` — closing the
 * context — and `RecordPlugin.destroy()` then calls `stopMic()`, which invokes
 * `micStream.onDestroy()` a second time, because the event path never clears
 * `micStream`. The second `close()` rejects with `InvalidStateError: Cannot
 * close a closed AudioContext`; it is an unhandled rejection, so wrapping
 * `destroy()` in a try/catch does not suppress it (it reached Sentry from
 * production every time a recording was cancelled).
 *
 * `stopMic()` clears `micStream` and unsubscribes the `"destroy"` listener
 * before closing, so the subsequent `destroy()` has nothing left to close.
 */
function teardownRecord(record: {
  stopMic?: () => void;
  destroy: () => void;
}): void {
  try {
    record.stopMic?.();
  } catch {
    // Ignore — the mic may already be stopped
  }

  try {
    record.destroy();
  } catch {
    // Ignore errors when destroying
  }
}

export function useWaveformRecorder({
  config = {},
  autoStart = true,
  maxDuration,
  onMaxDurationReached,
  onRecordEnd,
  onError,
}: UseWaveformRecorderOptions = {}): UseWaveformRecorderReturn {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wavesurferRef = useRef<any>(null);
  const recordRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const limitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordedMsRef = useRef(0);
  const segmentStartRef = useRef<number | null>(null);
  const isDestroyedRef = useRef(false);

  // Store callbacks in refs to avoid dependency issues
  const onRecordEndRef = useRef(onRecordEnd);
  const onErrorRef = useRef(onError);
  onRecordEndRef.current = onRecordEnd;
  onErrorRef.current = onError;
  const maxDurationRef = useRef(maxDuration);
  const onMaxDurationReachedRef = useRef(onMaxDurationReached);
  maxDurationRef.current = maxDuration;
  onMaxDurationReachedRef.current = onMaxDurationReached;

  const [recordingState, setRecordingState] = useState<RecordingState>("idle");
  const [duration, setDuration] = useState(0);

  const configKey = JSON.stringify(config);
  // biome-ignore lint/correctness/useExhaustiveDependencies: configKey is the stable serialized form of config; tracking config directly would re-create mergedConfig on every render
  const mergedConfig = useMemo(
    () => ({ ...DEFAULT_WAVEFORM_CONFIG, ...config }),
    [configKey]
  );

  // The 1s display tick restarts on every resume and drops the partial second
  // before each pause, so the limit is enforced on real recorded time instead.
  const closeSegment = useCallback(() => {
    if (limitTimerRef.current) {
      clearTimeout(limitTimerRef.current);
      limitTimerRef.current = null;
    }
    if (segmentStartRef.current !== null) {
      recordedMsRef.current += performance.now() - segmentStartRef.current;
      segmentStartRef.current = null;
    }
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    closeSegment();
  }, [closeSegment]);

  const stopRecording = useCallback(() => {
    if (!recordRef.current) {
      return;
    }

    recordRef.current.stopRecording();
    setRecordingState("idle");
    stopTimer();
    recordedMsRef.current = 0;
  }, [stopTimer]);

  const startTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    timerRef.current = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);

    closeSegment();
    segmentStartRef.current = performance.now();
    const limit = maxDurationRef.current;
    if (!isDurationLimit(limit)) {
      return;
    }
    limitTimerRef.current = setTimeout(
      () => {
        limitTimerRef.current = null;
        stopRecording();
        setDuration(limit);
        onMaxDurationReachedRef.current?.();
      },
      Math.max(0, limit * MS_PER_SECOND - recordedMsRef.current)
    );
  }, [closeSegment, stopRecording]);

  const destroy = useCallback(() => {
    if (isDestroyedRef.current) {
      return;
    }
    isDestroyedRef.current = true;

    stopTimer();

    if (recordRef.current) {
      teardownRecord(recordRef.current);
      recordRef.current = null;
    }

    if (wavesurferRef.current) {
      try {
        wavesurferRef.current.destroy();
      } catch {
        // Ignore errors when destroying (e.g., AudioContext already closed)
      }
      wavesurferRef.current = null;
    }
  }, [stopTimer]);

  const startRecording = useCallback(async () => {
    if (!recordRef.current) {
      return;
    }

    try {
      await recordRef.current.startRecording();
      setRecordingState("recording");
      startTimer();
    } catch (error) {
      onErrorRef.current?.(error as Error);
    }
  }, [startTimer]);

  const pauseRecording = useCallback(() => {
    if (!recordRef.current || recordingState !== "recording") {
      return;
    }

    recordRef.current.pauseRecording();
    setRecordingState("paused");
    stopTimer();
  }, [recordingState, stopTimer]);

  const resumeRecording = useCallback(() => {
    if (!recordRef.current || recordingState !== "paused") {
      return;
    }

    recordRef.current.resumeRecording();
    setRecordingState("recording");
    startTimer();
  }, [recordingState, startTimer]);

  useEffect(() => {
    let isMounted = true;
    isDestroyedRef.current = false;

    const initWaveSurfer = async () => {
      if (!containerRef.current) {
        return;
      }

      try {
        const WaveSurfer = (await import("wavesurfer.js")).default;
        const RecordPlugin = (
          await import("wavesurfer.js/dist/plugins/record.esm.js")
        ).default;

        if (!isMounted || !containerRef.current) {
          return;
        }

        const wavesurfer = WaveSurfer.create({
          container: containerRef.current,
          height: mergedConfig.height,
          normalize: mergedConfig.normalize,
          waveColor: mergedConfig.waveColor,
          progressColor: mergedConfig.progressColor,
          cursorColor: mergedConfig.cursorColor,
          cursorWidth: mergedConfig.cursorWidth,
          barWidth: mergedConfig.barWidth,
          barGap: mergedConfig.barGap,
          barRadius: mergedConfig.barRadius,
          barHeight: mergedConfig.barHeight,
          fillParent: true,
          interact: mergedConfig.interact,
          autoScroll: true,
          autoCenter: true,
          sampleRate: 8000,
        });

        const record = wavesurfer.registerPlugin(
          RecordPlugin.create({
            scrollingWaveform: true,
            renderRecordedAudio: false,
            mimeType: getBestAudioMimeType(),
          })
        );

        record.on("record-end", (blob: Blob) => {
          if (isMounted) {
            onRecordEndRef.current?.(blob);
          }
        });

        wavesurferRef.current = wavesurfer;
        recordRef.current = record;

        if (isMounted && autoStart) {
          await record.startRecording();
          setRecordingState("recording");
          setDuration(0);
          recordedMsRef.current = 0;
          startTimer();
        }
      } catch (error) {
        if (isMounted) {
          onErrorRef.current?.(error as Error);
        }
      }
    };

    initWaveSurfer();

    return () => {
      isMounted = false;
      stopTimer();

      if (recordRef.current) {
        teardownRecord(recordRef.current);
        recordRef.current = null;
      }

      if (wavesurferRef.current) {
        try {
          wavesurferRef.current.destroy();
        } catch {
          // Ignore
        }
        wavesurferRef.current = null;
      }
    };
  }, [autoStart, mergedConfig, startTimer, stopTimer]);

  return {
    containerRef,
    recordingState,
    duration,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    destroy,
  };
}
