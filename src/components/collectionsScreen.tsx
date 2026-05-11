import { useState } from "react";
import { Dimensions, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type CollectionItem = {
  manufacturer_id?: number;
  manufacturer?: {
    name?: string;
    id?: number;
  };
  name?: string;
  quantity?: number;
  total_value?: number;
  used_quantity?: number;
  used_value?: string;
  current_quantity?: number;
  current_value?: string;
  details_count?: number;
  id?: number;
  created_at?: string;
};

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;

const CollectionsScreen = () => {
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const {
    subContainer,
    headerRow,
    headerCell,
    wideHeaderCell,
    midHeaderCell,
    thinHeaderCell,
    pressableTextStyle,
    listStyle,
    itemRow,
    itemCell,
    wideItemCell,
    midItemCell,
    thinItemCell,
    priorityCell,
    actionCell,
    actionButton,
    rowIcon,
  } = styles;

  const renderItem = ({ item }: { item: CollectionItem }) => {
    return (
      <View style={styles.itemRow}>
        <Text style={[itemCell, wideItemCell]}>{item?.name}</Text>
        <Text style={[itemCell, wideItemCell]}>{item.manufacturer?.name}</Text>
        <Text style={[itemCell, thinItemCell]}>{item?.quantity}</Text>
        <Text style={[itemCell, midItemCell]}>{item?.total_value}</Text>
        <Text style={[itemCell, thinItemCell]}>{item?.used_quantity}</Text>
        <Text style={[itemCell, midItemCell]}>{item?.used_value}</Text>
        <Text style={[itemCell, thinItemCell]}>{item?.details_count}</Text>
        <Text style={[itemCell, thinItemCell]}>{item?.current_quantity}</Text>
        <Text style={[itemCell, midItemCell]}>{item?.current_value}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={subContainer}>
      <View style={headerRow}>
        <Text style={[headerCell, wideHeaderCell]}>SparePart</Text>
        <Text style={[headerCell, wideHeaderCell]}>Manufacturer</Text>
        <Text style={[headerCell, thinHeaderCell]}>I Qnt</Text>
        <Text style={[headerCell, midHeaderCell]}>I Value</Text>
        <Text style={[headerCell, thinHeaderCell]}>Comp Cars</Text>
        <Text style={[headerCell, thinHeaderCell]}>R Qnt</Text>
        <Text style={[headerCell, midHeaderCell]}>R Value</Text>
        <Text style={[headerCell, thinHeaderCell]}>Details</Text>
        <Text style={[headerCell, thinHeaderCell]}>C Qnt</Text>
        <Text style={[headerCell, midHeaderCell]}>C Value</Text>
      </View>
      <FlatList
        data={collections}
        renderItem={renderItem}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        style={styles.listStyle}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-start",
    columnGap: 20,
    width: screenWidth * 0.8,
    marginTop: 15,
    marginBottom: 20,
    padding: 9,
    paddingHorizontal: 10,
    backgroundColor: "#ffffff",
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    columnGap: 5,
    width: "100%",
    height: 30,
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
    borderBottomStartRadius: 0,
    borderBottomEndRadius: 0,
    padding: 1,
    textAlignVertical: "center",
  },

  headerCell: {
    textAlign: "left",
    fontSize: 14,
    fontWeight: 500,
    color: "#2B3856",
    borderWidth: 0,
    borderColor: "gray",
    marginLeft: 4,
  },

  wideHeaderCell: {
    flex: 1.5,
  },

  midHeaderCell: {
    flex: 1,
  },

  thinHeaderCell: {
    flex: 0.8,
  },

  pressableTextStyle: {
    fontSize: 12,
  },

  actionHeaderCell: {
    flex: 1,
    marginLeft: 4,
  },

  listStyle: {
    width: "100%",
    height: "auto",
    borderBottomStartRadius: 15,
    borderBottomEndRadius: 15,
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    minHeight: 40,
    maxHeight: "auto",
    marginBottom: 2,
  },

  itemCell: {
    fontSize: 12,
    lineHeight: 30,
    textAlign: "left",
    borderWidth: 0,
    borderColor: "gray",
    marginLeft: 4,
  },

  wideItemCell: {
    flex: 1.5,
  },

  midItemCell: {
    flex: 1,
  },

  thinItemCell: {
    flex: 0.8,
  },

  priorityCell: {
    color: "white",
    textAlign: "center",
    marginHorizontal: 5,
  },

  actionCell: {
    flex: 1.2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },

  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "auto",
    color: "blue",
    fontWeight: 300,
    margin: 1,
    borderRadius: 15,
    backgroundColor: "#f8f9fa",
    padding: 2,
  },

  rowIcon: {
    borderWidth: 0,
    borderColor: "transparent",
    marginHorizontal: 5,
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
  },
});
export default CollectionsScreen;
