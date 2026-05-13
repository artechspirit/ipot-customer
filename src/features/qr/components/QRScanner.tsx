import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Text } from "@/src/components/ui/text";
import { CameraView } from "expo-camera";
import * as Haptics from "expo-haptics";
import { router, useFocusEffect } from "expo-router";
import {
  AlertTriangle,
  Ban,
  Camera as CameraIcon,
  CheckCircle,
  ScanLine,
  Settings,
} from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react"; // ✅ Tambah useRef, useCallback
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Linking,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQRScanner } from "../hooks/useQRScanner";

// ─────────────────────────────────────────────────────────────
// STYLES: Layout & Positioning Only
// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black" },
  camera: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 10 },
  scanArea: {
    position: "absolute",
    top: "26%",
    bottom: "32%",
    left: 32,
    right: 32,
    borderRadius: 28,
    overflow: "hidden",
  },
  scanFrame: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.6)",
    borderRadius: 28,
  },
  laserContainer: { ...StyleSheet.absoluteFillObject, overflow: "hidden" },
  laser: {
    width: "100%",
    height: 2,
    backgroundColor: "#22c55e",
    shadowColor: "#22c55e",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 12,
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 30,
  },
});

// ─────────────────────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────

const ScanCorners = () => (
  <>
    {[
      { pos: "top-0 left-0", radius: "rounded-tl-2xl" },
      { pos: "top-0 right-0", radius: "rounded-tr-2xl" },
      { pos: "bottom-0 left-0", radius: "rounded-bl-2xl" },
      { pos: "bottom-0 right-0", radius: "rounded-br-2xl" },
    ].map((corner, i) => (
      <View key={i} className={`absolute ${corner.pos} w-10 h-10`}>
        <View
          className={`absolute ${corner.pos} w-10 h-1 border-t-4 border-l-4 border-primary ${corner.radius}`}
        />
        <View
          className={`absolute ${corner.pos} w-1 h-10 border-l-4 border-t-4 border-primary ${corner.radius}`}
        />
      </View>
    ))}
  </>
);

const ScanOverlay = ({
  laserAnim,
  scanHeight,
  onLayout,
  isScanning,
  safeAreaInsets,
}: {
  laserAnim: Animated.Value;
  scanHeight: number;
  onLayout: (e: LayoutChangeEvent) => void;
  isScanning: boolean;
  safeAreaInsets: { top: number; bottom: number };
}) => {
  const headerTop = safeAreaInsets.top + 12;
  const footerBottom = Math.max(safeAreaInsets.bottom, 24) + 12;

  return (
    <View style={styles.overlay} pointerEvents="none">
      {/* Dim Background */}
      <View className="absolute inset-0 bg-background/80" />

      {/* Header */}
      <View
        className="absolute left-0 right-0 items-center px-6"
        style={{ top: headerTop }}
      >
        <Text className="text-2xl font-extrabold mb-2 text-center text-foreground">
          Scan QR Code Meja
        </Text>
        <Text className="text-muted-foreground text-sm text-center leading-5 px-2">
          Arahkan kamera ke QR Code pada meja untuk mulai memesan menu
        </Text>
      </View>

      {/* Scan Area */}
      <View style={styles.scanArea} onLayout={onLayout}>
        <View style={styles.scanFrame} />
        <ScanCorners />

        {/* Animated Laser */}
        <View style={styles.laserContainer}>
          <Animated.View
            style={[
              styles.laser,
              {
                transform: [
                  {
                    translateY: laserAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-8, Math.max(40, scanHeight - 8)],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
      </View>

      {/* Footer Status */}
      <View
        className="absolute left-0 right-0 items-center px-6"
        style={{ bottom: footerBottom }}
      >
        {isScanning && (
          <Card className="w-full max-w-xs">
            <CardContent className="py-3 flex-row items-center justify-center gap-2">
              <Animated.View
                style={{
                  opacity: laserAnim.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.4, 1, 0.4],
                  }),
                }}
              >
                <ScanLine size={16} className="text-primary" />
              </Animated.View>
              <Text className="text-primary font-medium">
                Memindai QR Code...
              </Text>
            </CardContent>
          </Card>
        )}
      </View>
    </View>
  );
};

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────

export default function QRScanner() {
  const {
    state,
    cameraType,
    scannerRef,
    requestPermission,
    handleBarCodeScanned,
    cleanup,
    reset,
  } = useQRScanner();

  const [cameraReady, setCameraReady] = useState(false);
  const [scanAreaHeight, setScanAreaHeight] = useState(300);
  const laserAnim = useState(() => new Animated.Value(0))[0];
  const insets = useSafeAreaInsets();

  // 🔒 Lock ref: mencegah multiple trigger scan (FIX UTAMA)
  const isProcessingRef = useRef(false);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(laserAnim, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    animation.start();

    requestPermission();

    return () => {
      animation.stop();
      cleanup();
    };
  }, [requestPermission, cleanup, laserAnim]);

  useFocusEffect(
    useCallback(() => {
      // Saat screen fokus, reset lock agar siap scan lagi
      reset();
    }, [reset]),
  );

  // 🎯 Haptic feedback saat scan sukses
  useEffect(() => {
    if (state.status === "success") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [state.status]);

  // 🔄 Reset lock saat screen kembali fokus
  useFocusEffect(
    useCallback(() => {
      isProcessingRef.current = false;
    }, []),
  );

  const handleScanAreaLayout = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    if (height > 0 && height !== scanAreaHeight) {
      setScanAreaHeight(height);
    }
  };

  const openAppSettings = async () => {
    if (Platform.OS === "ios") {
      Linking.openURL("app-settings:");
    } else {
      Linking.openSettings();
    }
  };

  // ─────────────────────────────────────────────────────────
  // SCANNING STATE
  // ─────────────────────────────────────────────────────────
  if (state.status === "scanning" || state.status === "idle") {
    return (
      <View style={styles.container}>
        <CameraView
          ref={scannerRef}
          style={styles.camera}
          facing={cameraType}
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onCameraReady={() => setCameraReady(true)}
          // ✅ FIX: Gunakan lock mechanism agar redirect instan saat QR terdeteksi
          onBarcodeScanned={
            cameraReady && !isProcessingRef.current
              ? (result) => {
                  isProcessingRef.current = true;
                  handleBarCodeScanned(result);
                }
              : undefined
          }
          accessibilityLabel="Kamera pemindai QR Code"
        />
        <ScanOverlay
          laserAnim={laserAnim}
          scanHeight={scanAreaHeight}
          onLayout={handleScanAreaLayout}
          isScanning={state.status === "scanning"}
          safeAreaInsets={insets}
        />
      </View>
    );
  }

  // ─────────────────────────────────────────────────────────
  // MODAL STATES
  // ─────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      {cameraReady && (
        <CameraView
          style={styles.camera}
          facing={cameraType}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      )}

      {/* ✅ Modal Overlay dengan Safe Area Padding */}
      <View
        style={[
          styles.modalOverlay,
          {
            paddingTop: insets.top + 24,
            paddingBottom: insets.bottom + 24,
            paddingLeft: 24,
            paddingRight: 24,
          },
        ]}
      >
        {state.status === "permission-checking" && (
          <Card className="w-full max-w-sm">
            <CardHeader className="items-center">
              <View className="w-16 h-16 rounded-2xl bg-muted items-center justify-center mb-2">
                <CameraIcon size={32} className="text-foreground" />
              </View>
              <CardTitle className="text-center">
                Meminta Akses Kamera
              </CardTitle>
              <CardDescription className="text-center">
                Izinkan akses kamera untuk memindai QR Code meja dan mulai
                memesan
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {state.status === "permission-denied" && (
          <Card className="w-full max-w-sm">
            <CardHeader className="items-center">
              <View className="w-16 h-16 rounded-2xl bg-muted items-center justify-center mb-2">
                <Ban size={32} className="text-destructive" />
              </View>
              <CardTitle className="text-center">Izin Kamera Ditolak</CardTitle>
              <CardDescription className="text-center">
                Akses kamera diperlukan untuk memindai QR Code. Silakan aktifkan
                di pengaturan perangkat.
              </CardDescription>
            </CardHeader>
            <CardContent className="gap-2">
              <Button
                onPress={openAppSettings}
                variant="default"
                className="w-full"
              >
                <Text className="flex-row items-center gap-2">
                  <Settings size={16} />
                  Buka Pengaturan
                </Text>
              </Button>
            </CardContent>
            <CardFooter className="justify-center">
              <Button
                variant="ghost"
                onPress={requestPermission}
                className="w-full"
              >
                <Text className="text-muted-foreground">Coba Lagi</Text>
              </Button>
            </CardFooter>
          </Card>
        )}

        {state.status === "error" && (
          <Card className="w-full max-w-sm">
            <CardHeader className="items-center">
              <View className="w-16 h-16 rounded-2xl bg-muted items-center justify-center mb-2">
                <AlertTriangle size={32} className="text-destructive" />
              </View>
              <CardTitle className="text-center">Gagal Memindai</CardTitle>
              <CardDescription className="text-center">
                {state.message}
              </CardDescription>
            </CardHeader>
            <CardContent className="gap-2">
              <Button
                onPress={requestPermission}
                variant="default"
                className="w-full"
              >
                <Text>Ulangi Pemindaian</Text>
              </Button>
            </CardContent>
            <CardFooter className="justify-center">
              <Button
                variant="ghost"
                onPress={() => router.back()}
                className="w-full"
              >
                <Text className="text-muted-foreground">Kembali</Text>
              </Button>
            </CardFooter>
          </Card>
        )}

        {state.status === "success" && (
          <Card className="w-full max-w-sm border-primary">
            <CardHeader className="items-center">
              <View className="w-16 h-16 rounded-2xl bg-primary/10 items-center justify-center mb-2">
                <CheckCircle size={32} className="text-primary" />
              </View>
              <CardTitle className="text-center text-primary">
                Meja Ditemukan!
              </CardTitle>
              <CardDescription className="text-center">
                Mengarahkan ke halaman pemesanan menu...
              </CardDescription>
            </CardHeader>
          </Card>
        )}
      </View>
    </View>
  );
}
