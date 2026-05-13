import QRScanner from "@/src/features/qr/components/QRScanner";
import { Stack } from "expo-router";

export default function ScanScreen() {
  return (
    <>
      <Stack.Screen
        options={{
          headerShown: false,
          title: "Scan QR",
          animation: "slide_from_bottom",
        }}
      />
      <QRScanner />
    </>
  );
}
