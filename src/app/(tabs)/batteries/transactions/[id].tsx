import BatteryTransactionHistory from "@/src/components/batteryTransactionHistory";
import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const BatteryTransactionsScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <SafeAreaProvider style={styles.container}>
      <OpenDrawerButton title="Battery Transactions" />
      <BatteryTransactionHistory batteryId={Number(id)} />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#E4E6EB" },
});

export default BatteryTransactionsScreen;
