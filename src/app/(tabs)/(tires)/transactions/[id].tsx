import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import TireTransactionHistory from "@/src/components/tireTransactionHistory";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const TireTransactionsScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <SafeAreaProvider style={styles.container}>
      <OpenDrawerButton title="Tire Transactions" />
      <TireTransactionHistory tireId={Number(id)} />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E4E6EB",
  },
});

export default TireTransactionsScreen;
