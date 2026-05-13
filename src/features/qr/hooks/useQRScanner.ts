import {
  BarcodeScanningResult,
  CameraType,
  CameraView,
  useCameraPermissions,
} from "expo-camera";
import { router } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { parseQRCode } from "../utils/qrParser";

export type ScanState =
  | { status: "idle" }
  | { status: "permission-checking" }
  | { status: "permission-denied" }
  | { status: "scanning" }
  | { status: "error"; message: string }
  | { status: "success"; tableId: string };

export const useQRScanner = () => {
  const [state, setState] = useState<ScanState>({ status: "idle" });
  const [cameraType, setCameraType] = useState<CameraType>("back");
  const scannerRef = useRef<CameraView>(null);

  // ✅ Update tipe ref: support 'LOCKED' state untuk first-win lock
  const scanTimeoutRef = useRef<
    ReturnType<typeof setTimeout> | "LOCKED" | null
  >(null);

  const [permission, requestPermission] = useCameraPermissions();

  // ✅ FIX: Ganti debounce "last-win" → lock "first-win"
  const handleBarCodeScanned = useCallback((result: BarcodeScanningResult) => {
    // 🔒 Jika sudah diproses/locked, abaikan scan berikutnya
    if (scanTimeoutRef.current) {
      return;
    }

    // 🔒 Set lock segera (bukan setTimeout)
    scanTimeoutRef.current = "LOCKED";

    // 🔍 Parse langsung tanpa debounce delay
    const tableId = parseQRCode(result.data);

    if (tableId) {
      setState({ status: "success", tableId });

      // ✅ Navigasi dengan delay kecil untuk UX feedback
      setTimeout(() => {
        router.push(`/menu?tableId=${encodeURIComponent(tableId)}`);
      }, 100);
    } else {
      // ❌ QR invalid: reset lock agar bisa scan ulang
      scanTimeoutRef.current = null;

      setState({
        status: "error",
        message: "Invalid QR code. Please scan an IPOT table QR.",
      });

      // Auto-reset ke scanning setelah 2s
      setTimeout(() => {
        setState((prev) =>
          prev.status === "error" ? { status: "scanning" } : prev,
        );
      }, 2000);
    }
  }, []);

  const toggleCamera = useCallback(() => {
    setCameraType((prev) => (prev === "back" ? "front" : "back"));
  }, []);

  const reset = useCallback(() => {
    setState({ status: "idle" });
    if (scanTimeoutRef.current && scanTimeoutRef.current !== "LOCKED") {
      clearTimeout(scanTimeoutRef.current);
    }
    scanTimeoutRef.current = null; // ← Clear lock
  }, []);

  // Cleanup on unmount
  const cleanup = useCallback(() => {
    if (scanTimeoutRef.current && scanTimeoutRef.current !== "LOCKED") {
      clearTimeout(scanTimeoutRef.current);
    }
  }, []);

  return {
    state,
    cameraType,
    scannerRef,
    requestPermission,
    handleBarCodeScanned,
    toggleCamera,
    reset,
    cleanup,
    permission,
  };
};
