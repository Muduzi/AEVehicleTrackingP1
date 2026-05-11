import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";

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

  const {
    subContainer,
    policyContainer,
    policyTitle,
    policyTitleText,
    mainInformation,
    mainInformation1,
    information,
    informationTitle,
    addContainer,
    addButton,
    addButtonText,
    informationContent,
    mainInformation2,
    information2Content,
    information2Title,
    information2ContentText1,
    information2ContentText2,
    information2TitleText,
    sectionContainer,
    sectionTitleContainer,
    sectionTitleContainerText,
    sectionItems,
    sectionItem,
    sectionItemTitle,
    sectionItemTitleText,
    sectionItemContent,
    sectionItemContentText,
    table,
    tableTitle,
    tableTitleText,
    tableHeader,
    tableHeaderCell,
    tableBody,
    tableBodyRow,
    tableBodyCell,
    tableCellWide,
    tableCellNarrow,
  } = styles;

  const router = useRouter();

  const getInsuranceHistory = async () => {
    try {
      const response = await api.get(`/insurance/by_car/${carDetailsId}`);
      if (response.data) {
        setInsurance(response.data);
      } else {
        console.log(`failed to get Insurance History`);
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
        console.log(`failed to get COF History`);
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
      <View style={tableBodyRow}>
        <Text style={[tableBodyCell, tableCellWide]}>{item.provider}</Text>
        <Text style={[tableBodyCell, tableCellNarrow]}>
          {item?.policy_number}
        </Text>
        <Text style={[tableBodyCell, tableCellNarrow]}>
          {item.start_date?.split("T")[0]}
        </Text>
        <Text style={[tableBodyCell, tableCellNarrow]}>
          {item.expiry_date?.split("T")[0]}
        </Text>
      </View>
    );
  };

  const renderCOF = ({ item }: { item: COF }) => {
    return (
      <View style={tableBodyRow}>
        <Text style={[tableBodyCell, tableCellWide]}>
          {item.certificate_number}
        </Text>
        <Text style={[tableBodyCell, tableCellNarrow]}>
          {item.start_date?.split("T")[0]}
        </Text>
        <Text style={[tableBodyCell, tableCellNarrow]}>
          {item.expiry_date?.split("T")[0]}
        </Text>
      </View>
    );
  };
  return (
    <View style={subContainer}>
      <View style={policyContainer}>
        <Pressable style={policyTitle}>
          <Text style={policyTitleText}>Insurance</Text>
        </Pressable>
        <View style={mainInformation}>
          <View style={mainInformation1}>
            <Pressable style={information}>
              <Text style={informationTitle}>Provider</Text>
              <Text style={informationContent}>: {insurance[0]?.provider}</Text>
            </Pressable>
            <Pressable style={information}>
              <Text style={informationTitle}>Policy Number</Text>
              <Text style={informationContent}>
                : {insurance[0]?.policy_number}
              </Text>
            </Pressable>
            <View style={addContainer}>
              <TouchableOpacity
                style={addButton}
                onPress={() => renewInsurance()}
                activeOpacity={0.5}
              >
                <Text style={addButtonText}>Renew Insurance</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={mainInformation2}>
            <View style={information2Content}>
              <Text style={information2ContentText1}>
                {insurance[0]?.days_used}
              </Text>
              <Text style={information2ContentText2}>
                /{insurance[0]?.policy_duration}
              </Text>
            </View>
            <View style={information2Title}>
              <Text style={information2TitleText}>Days to expiry</Text>
            </View>
          </View>
        </View>
        <View style={sectionContainer}>
          <View style={sectionTitleContainer}>
            <Text style={sectionTitleContainerText}>Usage Range</Text>
          </View>
          <View style={sectionItems}>
            <Pressable style={sectionItem}>
              <View style={sectionItemContent}>
                <Text style={sectionItemContentText}>
                  {" "}
                  {insurance[0]?.start_date?.split("T")[0]}
                </Text>
              </View>
              <View style={sectionItemTitle}>
                <Text style={sectionItemTitleText}>Start Date</Text>
              </View>
            </Pressable>
            <Pressable style={sectionItem}>
              <View style={sectionItemContent}>
                <Text style={sectionItemContentText}>
                  {" "}
                  {insurance[0]?.expiry_date?.split("T")[0]}
                </Text>
              </View>
              <View style={sectionItemTitle}>
                <Text style={sectionItemTitleText}>Expiry Date</Text>
              </View>
            </Pressable>
          </View>
        </View>
        <View style={table}>
          <View style={tableTitle}>
            <Text style={tableTitleText}>Insurance History</Text>
          </View>
          <View style={tableHeader}>
            <Text style={[tableHeaderCell, tableCellWide]}>Provider</Text>
            <Text style={[tableHeaderCell, tableCellNarrow]}>Policy No</Text>
            <Text style={[tableHeaderCell, tableCellNarrow]}>Start Date</Text>
            <Text style={[tableHeaderCell, tableCellNarrow]}>Expiry Date</Text>
          </View>
          <FlatList
            style={tableBody}
            data={insurance}
            renderItem={renderInsurance}
            keyExtractor={(i, index) => i.id?.toString() || index.toString()}
          />
        </View>
      </View>
      <View style={policyContainer}>
        <Pressable style={policyTitle}>
          <Text style={policyTitleText}>Certificate Of Fitness</Text>
        </Pressable>
        <View style={mainInformation}>
          <View style={[mainInformation1, { justifyContent: "space-around" }]}>
            <Pressable style={information}>
              <Text style={informationTitle}>Certificate Number</Text>
              <Text style={informationContent}>
                : {cof[0]?.certificate_number}
              </Text>
            </Pressable>
            <View style={addContainer}>
              <TouchableOpacity
                style={addButton}
                onPress={() => renewCOF()}
                activeOpacity={0.5}
              >
                <Text style={addButtonText}>Renew COF</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={mainInformation2}>
            <View style={information2Content}>
              <Text style={information2ContentText1}>{cof[0]?.days_used}</Text>
              <Text style={information2ContentText2}>
                /{cof[0]?.policy_duration}
              </Text>
            </View>
            <View style={information2Title}>
              <Text style={information2TitleText}>Days to expiry</Text>
            </View>
          </View>
        </View>
        <View style={sectionContainer}>
          <View style={sectionTitleContainer}>
            <Text style={sectionTitleContainerText}>Usage Range</Text>
          </View>
          <View style={sectionItems}>
            <Pressable style={sectionItem}>
              <View style={sectionItemContent}>
                <Text style={sectionItemContentText}>
                  {cof[0]?.start_date?.split("T")[0]}
                </Text>
              </View>
              <View style={sectionItemTitle}>
                <Text style={sectionItemTitleText}>Start Date</Text>
              </View>
            </Pressable>
            <Pressable style={sectionItem}>
              <View style={sectionItemContent}>
                <Text style={sectionItemContentText}>
                  {cof[0]?.expiry_date?.split("T")[0]}
                </Text>
              </View>
              <View style={sectionItemTitle}>
                <Text style={sectionItemTitleText}>Expiry Date</Text>
              </View>
            </Pressable>
          </View>
        </View>
        <View style={table}>
          <View style={tableTitle}>
            <Text style={tableTitleText}>Certificate Of Fitness History</Text>
          </View>
          <View style={tableHeader}>
            <Text style={[tableHeaderCell, tableCellWide]}>Certificate No</Text>
            <Text style={[tableHeaderCell, tableCellNarrow]}>Start Date</Text>
            <Text style={[tableHeaderCell, tableCellNarrow]}>Expiry Date</Text>
          </View>
          <FlatList
            style={tableBody}
            data={cof}
            renderItem={renderCOF}
            keyExtractor={(i, index) => i.id?.toString() || index.toString()}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 50,
    width: "100%",
    height: 600,
    // backgroundColor: "blue",
    marginBottom: 5,
  },

  policyContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "space-around",
    rowGap: 10,
    width: 500,
    height: "100%",
    padding: 5,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#f8f9fa",
    borderRadius: 15,
  },

  policyTitle: {
    flex: 0.06,
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    width: "100%",
    padding: 5,
    // backgroundColor: "#E4E6EB",
    borderRadius: 12,
  },
  policyTitleText: {
    height: "auto",
    fontSize: 17,
    color: "#2B3856",
    fontFamily: "Times New Roman",
    fontWeight: 600,
  },
  mainInformation: {
    flex: 0.3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    width: "100%",
    padding: 5,
    borderWidth: 1,
    borderColor: "#f8f9fa",
    borderRadius: 15,
  },

  mainInformation1: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "space-around",
    width: "70%",
    height: "100%",
  },

  information: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
  },

  informationTitle: {
    width: "40%",
    color: "#2B3856",
    fontSize: 14,
    fontWeight: 400,
  },

  addContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    alignSelf: "flex-end",
    position: "relative",
    width: "100%",
    bottom: 0,
    // backgroundColor: "pink",
  },

  addButton: {
    alignItems: "flex-start",
    justifyContent: "center",
    width: "auto",
    height: 25,
    padding: 5,
    paddingHorizontal: 10,
    backgroundColor: "#E4E6EB",
    // borderWidth: 0.2,
    borderColor: "#2B3856",
    borderRadius: 15,
  },

  addButtonText: {
    width: "100%",
    height: "100%",
    fontSize: 13,
    fontWeight: 400,
    color: "#2B3856",
    marginBottom: 3,
  },

  informationContent: {
    width: "60%",
    color: "gray",
    fontSize: 13,
  },

  mainInformation2: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-evenly",
    rowGap: 10,
    width: "30%",
    height: "100%",
    padding: 10,
    backgroundColor: "#f8f9fa",
    borderRadius: 15,
  },
  information2Content: {
    flex: 0.8,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    width: "100%",
  },

  information2ContentText1: {
    width: "auto",
    height: "auto",
    fontSize: 40,
    color: "#2B3856",
  },
  information2ContentText2: {
    alignItems: "baseline",
    width: "auto",
    height: "auto",
    fontSize: 20,
    fontWeight: 400,
    color: "#2B3856",
  },

  information2Title: {
    flex: 0.2,
    alignItems: "flex-start",
    justifyContent: "center",
    textAlign: "center",
    width: "100%",
    padding: 5,
    paddingBottom: 8,
    backgroundColor: "#E4E6EB",
    borderRadius: 12,
  },
  information2TitleText: {
    height: "auto",
    fontSize: 13,
    color: "#2B3856",
    fontWeight: 400,
  },

  sectionContainer: {
    flex: 0.25,
    flexDirection: "column",
    flexWrap: "wrap",
    alignItems: "flex-start",
    justifyContent: "space-between",
    width: "100%",
    // backgroundColor: "#E4E6EB",
    padding: 8,
    borderWidth: 1,
    borderColor: "#f8f9fa",
    borderRadius: 15,
  },
  sectionTitleContainer: {
    flex: 0.35,
    width: "100%",
  },
  sectionTitleContainerText: {
    color: "#2B3856",
    fontSize: 17,
    fontFamily: "Times New Roman",
    fontWeight: "500",
  },
  sectionItems: {
    flex: 0.8,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-around",
    columnGap: 10,
    width: "100%",
    margin: 2,
  },
  sectionItem: {
    width: "49%",
    height: 60,
    padding: 5,
    backgroundColor: "#f8f9fa",
    borderRadius: 15,
  },
  sectionItemTitle: {
    flex: 0.4,
    alignItems: "flex-start",
    justifyContent: "center",
    width: "100%",
    borderRadius: 10,
    // backgroundColor: "#E4E6EB",
  },
  sectionItemTitleText: {
    color: "gray",
    fontSize: 12,
    fontFamily: "Times New Roman",
    marginLeft: 5,
  },

  sectionItemContent: {
    flex: 0.7,
    alignItems: "flex-end",
    justifyContent: "flex-end",
    width: "100%",
    // backgroundColor: "yellow",
    textAlign: "justify",
    textAlignVertical: "bottom",
  },
  sectionItemContentText: {
    width: "100%",
    height: "auto",
    fontSize: 16,
    color: "#2B3856",
    marginLeft: 20,
  },

  table: {
    flex: 0.7,
    position: "relative",
    width: "100%",
    height: "50%",
    // backgroundColor: "purple",
    padding: 5,
    borderWidth: 1,
    borderColor: "#f8f9fa",
    borderRadius: 15,
  },
  tableTitle: {
    flex: 0.2,
    width: "100%",
    alignItems: "flex-start",
    justifyContent: "center",
    textAlign: "left",
    padding: 5,
    borderRadius: 12,
  },
  tableTitleText: {
    fontSize: 16,
    color: "#2B3856",
    fontFamily: "Times New Roman",
    fontWeight: 500,
  },

  tableHeader: {
    flex: 0.11,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    columnGap: 5,
    width: "100%",
    backgroundColor: "#E4E6EB",
    borderRadius: 10,
    borderBottomStartRadius: 0,
    borderBottomEndRadius: 0,
    padding: 5,
    textAlignVertical: "center",
  },
  tableHeaderCell: {
    backgroundColor: "#E4E6EB",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 400,
    color: "#2B3856",
  },
  tableCellWide: {
    flex: 0.4,
  },

  tableCellNarrow: {
    flex: 0.3,
  },

  tableBody: {
    flex: 0.6,
    width: "100%",
    backgroundColor: "#f8f9fa",
    borderRadius: 15,
    borderTopStartRadius: 0,
    borderTopEndRadius: 0,
    padding: 5,
    overflowY: "auto",
  },
  tableBodyRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    height: 30,
  },
  tableBodyCell: {
    alignItems: "center",
    justifyContent: "center",
    width: "auto",
    height: "100%",
    color: "gray",
    fontSize: 13,
    paddingHorizontal: 5,
    paddingVertical: 5,
  },
});

export default COFAndInsurance;
