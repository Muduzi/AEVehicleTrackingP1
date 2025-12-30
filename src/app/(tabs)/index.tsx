import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
  

export default function HomeScreen() {
  const { mainContainer } = styles; 
  return (
    <SafeAreaProvider style={mainContainer}>
      <View>
        <Text> Its working atleast</Text>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  subContainer: {
    flex: 0.5,
    alignItems: "center",
    justifyContent: "center"
  }
});
