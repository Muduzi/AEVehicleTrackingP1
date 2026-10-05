import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";

const { width } = Dimensions.get("window");
const isCompact = width < 900;

interface COFAndInsuranceProps {
  carDetailsId: number;
}

type Insurance = {
  provider?: string;
  policy_number?: string;
  issue_date?: string;
  start_date?: string;
  expiry_date?: string;
  car_details_id?: number;
  policy_duration?: number;
  days_used?: number;
  car_details: {
    year_of_purchase?: string;
    registration_date?: string;
    registration_number?: string;
    document_control_number?: string;
    car_type?: string;
    car_category?: string;
    mileage_unit?: string;
    purchase_mileage?: number;
    current_mileage?: number;
    status?: boolean;
    service_interval?: number;
    car_id?: number;
    car: {
      brand_name?: string;
      model_name?: string;
      model_code?: string;
      year_of_make?: string;
      chassis_number?: string;
      engine_version?: string;
      engine_number?: string;
      engine_size?: number;
      transmission?: string;
      drive_system?: string;
      fuel_type?: string;
      seats?: number;
      color?: string;
      weight_unit?: string;
      carrying_capacity?: number;
      towing_capacity?: number;
      id?: number;
      created_at?: string;
    };
    id?: number;
    created_at?: string;
  };
  id?: number;
  created_at?: string;
};

type COF = {
  certificate_number?: string;
  start_date?: string;
  expiry_date?: string;
  car_details_id?: number;
  policy_duration?: number;
  days_used?: number;
  car_details?: {
    year_of_purchase?: string;
    registration_date?: string;
    registration_number: string;
    document_control_number: string;
    car_type: string;
    car_category: string;
    mileage_unit: string;
    purchase_mileage?: number;
    current_mileage?: number;
    status?: boolean;
    service_interval?: number;
    car_id?: number;
    car?: {
      brand_name?: string;
      model_name?: string;
      model_code?: string;
      year_of_make?: string;
      chassis_number?: string;
      engine_version?: string;
      engine_number?: string;
      engine_size?: number;
      transmission?: string;
      drive_system?: string;
      fuel_type?: string;
      seats?: number;
      color?: string;
      weight_unit?: string;
      carrying_capacity?: number;
      towing_capacity?: number;
      id?: number;
      created_at?: string;
    };
    id?: number;
    created_at?: string;
  };
  id?: number;
  created_at?: string;
};

const COFAndInsurance = ({ carDetailsId }: COFAndInsuranceProps) => {
  const [insurance, setInsurance] = useState<Insurance[]>([]);
  const [cof, setCof] = useState<COF[]>([]);
  const router = useRouter();

  const getInsuranceHistory = async () => {
    try {
      const response = await api.get(`/insurance/by_car/${carDetailsId}`);
      if (response.data) {
        setInsurance(response.data);
      } else {
        console.log("failed to get Insurance History");
      }
    } catch (error) {
      console.log(`failed to get Insurance History : ${error}`);
      Alert.alert(`failed to get Insurance History : ${error}`);
    }
  };

  const getCOFHistory = async () => {
    try {
      const response = await api.get(`/cof/by_car/${carDetailsId}`);
      if (response.data) {
        setCof(response.data);
      } else {
        console.log("failed to get COF History");
      }
    } catch (error) {
      console.log(`failed to post COF : ${error}`);
      Alert.alert(`failed to post COF : ${error}`);
    }
  };

  const renewInsurance = async () => {
    router.push({
      pathname:
        "/(tabs)/(fleet)/carDetailsScreens/cofAndInsuranceGroup/createInsurance/[id]",
      params: { id: Number(carDetailsId) },
    });
  };

  const renewCOF = async () => {
    router.push({
      pathname:
        "/(tabs)/(fleet)/carDetailsScreens/cofAndInsuranceGroup/createCOF/[id]",
      params: { id: Number(carDetailsId) },
    });
  };

  useEffect(() => {
    getInsuranceHistory();
    getCOFHistory();
  }, [carDetailsId]);

  const renderInsurance = ({ item }: { item: Insurance }) => {
    return (
      <View style={styles.tableBodyRow}>
        <Text style={[styles.tableBodyCell, styles.tableCellWide]}>
          {item.provider || "N/A"}
        </Text>
        <Text style={[styles.tableBodyCell, styles.tableCellNarrow]}>
          {item.policy_number || "N/A"}
        </Text>
        <Text style={[styles.tableBodyCell, styles.tableCellNarrow]}>
          {item.start_date?.split("T")[0] || "N/A"}
        </Text>
        <Text style={[styles.tableBodyCell, styles.tableCellNarrow]}>
          {item.expiry_date?.split("T")[0] || "N/A"}
        </Text>
      </View>
    );
  };

  const renderCOF = ({ item }: { item: COF }) => {
    return (
      <View style={styles.tableBodyRow}>
        <Text style={[styles.tableBodyCell, styles.tableCellWide]}>
          {item.certificate_number || "N/A"}
        </Text>
        <Text style={[styles.tableBodyCell, styles.tableCellNarrow]}>
          {item.start_date?.split("T")[0] || "N/A"}
        </Text>
        <Text style={[styles.tableBodyCell, styles.tableCellNarrow]}>
          {item.expiry_date?.split("T")[0] || "N/A"}
        </Text>
      </View>
    );
  };

  return (
    <View
      style={[styles.subContainer, isCompact && styles.subContainerCompact]}
    >
      <View style={styles.policyContainer}>
        <Pressable style={styles.policyTitle}>
          <Text style={styles.policyTitleText}>Insurance</Text>
        </Pressable>

        <View style={styles.mainInformation}>
          <View style={styles.mainInformation1}>
            <View style={styles.infoItem}>
              <Text style={styles.informationTitle}>Provider</Text>
              <Text style={styles.informationContent}>
                {insurance[0]?.provider || "N/A"}
              </Text>
            </View>

            <View style={styles.infoItem}>
              <Text style={styles.informationTitle}>Policy Number</Text>
              <Text style={styles.informationContent}>
                {insurance[0]?.policy_number || "N/A"}
              </Text>
            </View>

            <View style={styles.addContainer}>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => renewInsurance()}
                activeOpacity={0.5}
              >
                <Text style={styles.addButtonText}>Renew Insurance</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.mainInformation2}>
            <View style={styles.information2Content}>
              <Text style={styles.information2ContentText1}>
                {insurance[0]?.days_used ?? 0}
              </Text>
              <Text style={styles.information2ContentText2}>
                /{insurance[0]?.policy_duration ?? 0}
              </Text>
            </View>

            <View style={styles.information2Title}>
              <Text style={styles.information2TitleText}>Days in Use</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitleContainerText}>Usage Range</Text>

          <View style={styles.sectionItems}>
            <View style={styles.sectionItem}>
              <Text style={styles.sectionItemContentText}>
                {insurance[0]?.start_date?.split("T")[0] || "N/A"}
              </Text>
              <Text style={styles.sectionItemTitleText}>Start Date</Text>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionItemContentText}>
                {insurance[0]?.expiry_date?.split("T")[0] || "N/A"}
              </Text>
              <Text style={styles.sectionItemTitleText}>Expiry Date</Text>
            </View>
          </View>
        </View>

        <View style={styles.table}>
          <Text style={styles.tableTitleText}>Insurance History</Text>

          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.tableCellWide]}>
              Provider
            </Text>
            <Text style={[styles.tableHeaderCell, styles.tableCellNarrow]}>
              Policy No
            </Text>
            <Text style={[styles.tableHeaderCell, styles.tableCellNarrow]}>
              Start Date
            </Text>
            <Text style={[styles.tableHeaderCell, styles.tableCellNarrow]}>
              Expiry Date
            </Text>
          </View>

          <FlatList
            data={insurance}
            renderItem={renderInsurance}
            keyExtractor={(item, index) =>
              item.id?.toString() || index.toString()
            }
            scrollEnabled={false}
            contentContainerStyle={styles.tableBodyContent}
          />
        </View>
      </View>

      <View style={styles.policyContainer}>
        <Pressable style={styles.policyTitle}>
          <Text style={styles.policyTitleText}>Certificate Of Fitness</Text>
        </Pressable>

        <View style={styles.mainInformation}>
          <View
            style={[
              styles.mainInformation1,
              { justifyContent: "space-around" },
            ]}
          >
            <View style={styles.infoItem}>
              <Text style={styles.informationTitle}>Certificate Number</Text>
              <Text style={styles.informationContent}>
                {cof[0]?.certificate_number || "N/A"}
              </Text>
            </View>

            <View style={styles.addContainer}>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => renewCOF()}
                activeOpacity={0.5}
              >
                <Text style={styles.addButtonText}>Renew COF</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.mainInformation2}>
            <View style={styles.information2Content}>
              <Text style={styles.information2ContentText1}>
                {cof[0]?.days_used ?? 0}
              </Text>
              <Text style={styles.information2ContentText2}>
                /{cof[0]?.policy_duration ?? 0}
              </Text>
            </View>

            <View style={styles.information2Title}>
              <Text style={styles.information2TitleText}>Days in Use</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitleContainerText}>Usage Range</Text>

          <View style={styles.sectionItems}>
            <View style={styles.sectionItem}>
              <Text style={styles.sectionItemContentText}>
                {cof[0]?.start_date?.split("T")[0] || "N/A"}
              </Text>
              <Text style={styles.sectionItemTitleText}>Start Date</Text>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionItemContentText}>
                {cof[0]?.expiry_date?.split("T")[0] || "N/A"}
              </Text>
              <Text style={styles.sectionItemTitleText}>Expiry Date</Text>
            </View>
          </View>
        </View>

        <View style={styles.table}>
          <Text style={styles.tableTitleText}>
            Certificate Of Fitness History
          </Text>

          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.tableCellWide]}>
              Certificate No
            </Text>
            <Text style={[styles.tableHeaderCell, styles.tableCellNarrow]}>
              Start Date
            </Text>
            <Text style={[styles.tableHeaderCell, styles.tableCellNarrow]}>
              Expiry Date
            </Text>
          </View>

          <FlatList
            data={cof}
            renderItem={renderCOF}
            keyExtractor={(item, index) =>
              item.id?.toString() || index.toString()
            }
            scrollEnabled={false}
            contentContainerStyle={styles.tableBodyContent}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    width: width * 0.9,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "stretch",
    gap: 16,
    padding: 16,
    // backgroundColor: "#f4f7fb",
  },

  subContainerCompact: {
    flexDirection: "column",
  },

  policyContainer: {
    flex: 1,
    minWidth: 320,
    backgroundColor: "white",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#edf2f7",
    padding: 8,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  policyTitle: {
    width: "100%",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },

  policyTitleText: {
    fontSize: 17,
    color: "#2B3856",
    fontWeight: "700",
  },

  mainInformation: {
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-between",
    gap: 12,
    width: "100%",
    marginTop: 12,
    padding: 10,
    borderRadius: 14,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },

  mainInformation1: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "space-between",
    gap: 10,
  },

  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  informationTitle: {
    width: "42%",
    color: "#334155",
    fontSize: 12,
    fontWeight: "600",
  },

  informationContent: {
    flex: 1,
    color: "#475569",
    fontSize: 13,
    fontWeight: "500",
    textAlign: "right",
  },

  addContainer: {
    width: "100%",
    alignItems: "flex-end",
    marginTop: 4,
  },

  addButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#0f172a",
  },

  addButtonText: {
    color: "#ffffff",
    fontSize: 12.5,
    fontWeight: "600",
  },

  mainInformation2: {
    width: 130,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  information2Content: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    marginBottom: 8,
  },

  information2ContentText1: {
    fontSize: 32,
    fontWeight: "700",
    color: "#2B3856",
  },

  information2ContentText2: {
    fontSize: 18,
    fontWeight: "600",
    color: "#2B3856",
    marginLeft: 4,
    marginBottom: 4,
  },

  information2Title: {
    width: "100%",
    backgroundColor: "#f1f5f9",
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: "center",
  },

  information2TitleText: {
    fontSize: 12,
    color: "#334155",
    fontWeight: "600",
  },

  sectionContainer: {
    marginTop: 12,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    padding: 10,
  },

  sectionTitleContainerText: {
    color: "#2B3856",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },

  sectionItems: {
    flexDirection: "row",
    gap: 10,
  },

  sectionItem: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 12,
    minHeight: 70,
    justifyContent: "space-between",
  },

  sectionItemContentText: {
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "600",
    textAlign: "right",
  },

  sectionItemTitleText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "600",
  },

  table: {
    flex: 1,
    marginTop: 12,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
  },

  tableTitleText: {
    fontSize: 16,
    color: "#2B3856",
    fontWeight: "700",
    padding: 10,
  },

  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },

  tableHeaderCell: {
    fontSize: 12.5,
    color: "#334155",
    fontWeight: "700",
  },

  tableCellWide: {
    flex: 1.2,
  },

  tableCellNarrow: {
    flex: 0.9,
  },

  tableBodyContent: {
    flex: 1,
  },

  tableBodyRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#edf2f7",
    backgroundColor: "#ffffff",
  },

  tableBodyCell: {
    color: "#475569",
    fontSize: 12.5,
    lineHeight: 18,
  },
});

export default COFAndInsurance;
