import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import api from "./api";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
const screenHeight = dimensions.height;

type CarDetails = {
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
  project_id?: number;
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
  created_at?: number;
};

type Permission = {
  permission?: string;
  id?: number;

  created_at?: string;
};
type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  permission_group?: {
    group?: string;
    permissions?: Permission[];
    id?: 1;
    created_at?: string;
  };
  created_at?: string;
};

type DriverData = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  user: User;
  licence_duration: number;
  days_used: number;
  days_remaining: number;
  start_date: string;
  expiry_date: string;
  car_details?: CarDetails;

  created_at?: string;
};

const DriverProfileScreen = ({ Id }: { Id?: number }) => {
  const [driverData, setDriverData] = useState<DriverData | null>(null);

  const queryClient = useQueryClient();
  const getDriverData = async () => {
    const loggedInUser = await queryClient.getQueryData<User | undefined>([
      "loggedInUser",
    ]);
    if (loggedInUser) {
      const response = await api.get(`/driver/${loggedInUser.id}`);
      setDriverData(response.data);
    }
  };
  return (
    <View style={styles.subcontainer}>
      {/* <View style={styles.section1}>
        <View style={styles.profile}>
          <View style={styles.driverDetailProfile}>
            <Feather
              name="user"
              size={40}
              color="#fff"
              style={{ alignSelf: "center", marginTop: 20 }}
            />
          </View>
          <View style={styles.driverDetailsContent}>
            <View style={styles.driverDetailsContentItem}>
              <View style={styles.driverDetailsContentItemTitle}>
                <Text style={styles.driverDetailsContentItemTitleText}>
                  Full Name
                </Text>
                <Text style={styles.driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={styles.driverDetailsContentItemValue}>
                <Text style={styles.driverDetailsContentItemValueText}>
                  {driverData?.user?.user_name || "N/A"}
                </Text>
              </View>
            </View>
            <View style={styles.driverDetailsContentItem}>
              <View style={styles.driverDetailsContentItemTitle}>
                <Text style={styles.driverDetailsContentItemTitleText}>
                  <Feather name="mail" size={14} color="#888" />
                  Email
                </Text>
                <Text style={styles.driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={styles.driverDetailsContentItemValue}>
                <Text style={styles.driverDetailsContentItemValueText}>
                  {driverData?.user?.email}
                </Text>
              </View>
            </View>
            <View style={styles.driverDetailsContentItem}>
              <View style={styles.driverDetailsContentItemTitle}>
                <Text style={styles.driverDetailsContentItemTitleText}>
                  <Feather name="phone" size={14} color="#888" />
                  Phone
                </Text>
                <Text style={styles.driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={styles.driverDetailsContentItemValue}>
                <Text style={styles.driverDetailsContentItemValueText}>
                  {driverData?.phone1}
                </Text>
              </View>
            </View>
            <View style={styles.driverDetailsContentItem}>
              <View style={styles.driverDetailsContentItemTitle}>
                <Text style={styles.driverDetailsContentItemTitleText}>
                  <Feather name="phone" size={14} color="#888" />
                  Phone
                </Text>
                <Text style={styles.driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={styles.driverDetailsContentItemValue}>
                <Text style={styles.driverDetailsContentItemValueText}>
                  {driverData?.phone2}
                </Text>
              </View>
            </View>
          </View>
          <View style={[styles.driverDetailsContent, { flex: 4.3 }]}>
            <View style={styles.driverDetailsContentItem}>
              <View style={styles.driverDetailsContentItemTitle}>
                <Text style={styles.driverDetailsContentItemTitleText}>
                  Licence Number
                </Text>
                <Text style={styles.driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={styles.driverDetailsContentItemValue}>
                <Text style={styles.driverDetailsContentItemValueText}>
                  {driverData?.created_at?.split("T")[0]}
                </Text>
              </View>
            </View>
            <View style={styles.driverDetailsContentItem}>
              <View style={styles.driverDetailsContentItemTitle}>
                <Text style={styles.driverDetailsContentItemTitleText}>
                  Start Date
                </Text>
                <Text style={styles.driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={styles.driverDetailsContentItemValue}>
                <Text style={styles.driverDetailsContentItemValueText}>
                  {driverData?.start_date?.split("T")[0]}
                </Text>
              </View>
            </View>
            <View style={styles.driverDetailsContentItem}>
              <View style={styles.driverDetailsContentItemTitle}>
                <Text style={styles.driverDetailsContentItemTitleText}>
                  Expiry Date
                </Text>
                <Text style={styles.driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={styles.driverDetailsContentItemValue}>
                <Text style={styles.driverDetailsContentItemValueText}>
                  {driverData?.expiry_date?.split("T")[0]}
                </Text>
              </View>
            </View>
            <View style={styles.driverDetailsContentItem}>
              <View style={styles.driverDetailsContentItemTitle}>
                <Text style={styles.driverDetailsContentItemTitleText}>
                  Days Used
                </Text>
                <Text style={styles.driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={styles.driverDetailsContentItemValue}>
                <Text style={styles.driverDetailsContentItemValueText}>
                  {driverData?.days_used}
                </Text>
              </View>
            </View>
            <View style={styles.driverDetailsContentItem}>
              <View style={styles.driverDetailsContentItemTitle}>
                <Text style={styles.driverDetailsContentItemTitleText}>
                  Days Remaining
                </Text>
                <Text style={styles.driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={styles.driverDetailsContentItemValue}>
                <Text style={styles.driverDetailsContentItemValueText}>
                  {driverData?.days_remaining}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <View style={styles.vehicleHistory}></View>
      </View>
      <View style={styles.section2}>
        
        
      </View> */}

      <View style={styles.dailyInspetion}>
        <View style={styles.dailyInspectionContent}></View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  subcontainer: {
    flex: 1,
    width: screenWidth * 0.9,
    height: screenHeight * 0.9,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingVertical: 8,
  },
  section1: {
    flex: 1,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  profile: {
    flex: 0.7,
    alignItems: "center",
    flexDirection: "column",
    rowGap: 10,
    height: 600,
    backgroundColor: "purple",
    padding: 10,
    borderRadius: 10,
    shadowColor: "#ccc",
    shadowOffset: { width: 3, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },

  driverDetailProfile: {
    flex: 1.6,
    width: 150,
    alignSelf: "flex-start",
    borderRadius: 10,
    backgroundColor: "#ccc",
  },

  driverDetailsContent: {
    flex: 3.5,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    rowGap: 0,
    width: "100%",
    borderRadius: 15,
    backgroundColor: "#f8f9fa",
  },

  driverDetailsContentItem: {
    flex: 0.18,
    alignItems: "center",
    flexDirection: "row",
    columnGap: 10,
    width: "98%",
    backgroundColor: "transparent",
    paddingVertical: 10,
    paddingHorizontal: 3,
  },

  driverDetailsContentItemTitle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "35%",
    height: "100%",
  },

  driverDetailsContentItemTitleText: {
    fontSize: 14,
    color: "#888",
  },

  driverDetailsContentItemValue: {
    flexDirection: "row",
    alignItems: "center",
    width: "75%",
    height: "100%",
  },

  driverDetailsContentItemValueText: {
    fontSize: 13,
    color: "#2B3856",
    marginRight: 5,
  },

  vehicleHistory: {},
  section2: {},
  reportedIssues: {},

  dailyInspetion: {
    flex: 1,
    height: 200,
    backgroundColor: "#fff",
    borderRadius: 10,
  },
  dailyInspectionContent: {
    width: 200,
    height: 200,
    backgroundColor: "#f8f9fa",
  },
  dailyInspectionRate: {},
  dailyInspectionSubmission: {},
  dailyInspectionDateContainer: {},
  dailyInspectionDate: {},
  dailyInspectionDateTitle: {},
});
export default DriverProfileScreen;
