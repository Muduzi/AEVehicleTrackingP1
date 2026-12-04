import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import { getCarDetails } from "../utils/getDriverData";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;

export type CarDetailsExtra = {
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
  project: {
    name?: string;
    description?: string;
    leader_id: number;
    status?: boolean;
    start?: string;
    end?: string;
    leader: {
      user_name?: string;
      email?: string;
      is_active?: boolean;
      id?: number;
      created_at?: string;
    };
    sub_project?: [];
    id?: number;
    created_at?: string;
    updated_at?: string;
  };
  driver: {
    car_details_id?: number;
    user_id?: number;
    mileage_unit?: string;
    mileage_first_used?: number;
    mileage_last_used?: number;
    last_used?: string;
    id?: number;
    user: {
      user_name?: string;
      email?: string;
      is_active?: boolean;
      id?: number;
      created_at?: string;
    };
    created_at?: string;
  };
  issues_count?: number;
  mileage_since_last_service?: number;
  cof_days_remaining?: number;
  insurance_days_remaining?: number;
  id?: number;
  created_at?: number;
};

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

export type DriverData = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  user: {
    user_name: string;
    email: string;
    is_active?: boolean;
    id?: number;
    created_at?: string;
  };
  licence_duration: number;
  days_used: number;
  days_remaining: number;
  start_date: string;
  expiry_date: string;
  car_details?: CarDetails;

  created_at?: string;
};

const DriverScreen = ({ ID }: { ID: number }) => {
  const [driverData, setDriverData] = useState<DriverData | null>(null);
  const [carDetailsExtra, setCarDetailsExtra] =
    useState<CarDetailsExtra | null>(null);

  const queryClient = useQueryClient();
  const getData = async () => {
    setDriverData(queryClient.getQueryData(["driverData", ID]) as DriverData);
    setCarDetailsExtra(
      queryClient.getQueryData(["carDetailsExtra", ID]) as CarDetailsExtra,
    );
  };
  if (!driverData) {
    queryClient.setQueryData(["driverData", ID], getCarDetails(ID));
  }

  if (!carDetailsExtra) {
    queryClient.setQueryData(["carDetailsExtra", ID], getCarDetails(ID));
  }

  useEffect(() => {
    getData();
  }, [ID]);

  const {
    subContainer,
    driverDetailsContainer,
    driverDetailProfile,
    driverDetailsContent,
    driverDetailsContentItem,
    driverDetailsContentItemTitle,
    driverDetailsContentItemTitleText,
    driverDetailsContentItemValue,
    driverDetailsContentItemValueText,

    carDetailsContainer,
    statsContainer,
    statsItem,
    statsItemValue,
    statsItemTitle,
    carDetailsContent,
    carDetailsContentItem,
    carDetailsContentItemTitle,
    carDetailsContentItemTitleText,
    carDetailsContentItemValue,
    carDetailsContentItemValueText,
  } = styles;

  return (
    <View style={subContainer}>
      <View style={styles.section}>
        <View style={driverDetailsContainer}>
          <View style={driverDetailProfile}>
            <Feather
              name="user"
              size={40}
              color="#fff"
              style={{ alignSelf: "center", marginTop: 20 }}
            />
          </View>
          <View style={driverDetailsContent}>
            <View style={driverDetailsContentItem}>
              <View style={driverDetailsContentItemTitle}>
                <Text style={driverDetailsContentItemTitleText}>Full Name</Text>
                <Text style={driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={driverDetailsContentItemValue}>
                <Text style={driverDetailsContentItemValueText}>
                  {driverData?.user?.user_name}
                </Text>
              </View>
            </View>
            <View style={driverDetailsContentItem}>
              <View style={driverDetailsContentItemTitle}>
                <Text style={driverDetailsContentItemTitleText}>
                  <Feather name="mail" size={14} color="#888" />
                  Email
                </Text>
                <Text style={driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={driverDetailsContentItemValue}>
                <Text style={driverDetailsContentItemValueText}>
                  {driverData?.user?.email}
                </Text>
              </View>
            </View>
            <View style={driverDetailsContentItem}>
              <View style={driverDetailsContentItemTitle}>
                <Text style={driverDetailsContentItemTitleText}>
                  <Feather name="phone" size={14} color="#888" />
                  Phone
                </Text>
                <Text style={driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={driverDetailsContentItemValue}>
                <Text style={driverDetailsContentItemValueText}>
                  {driverData?.phone1}
                </Text>
              </View>
            </View>
            <View style={driverDetailsContentItem}>
              <View style={driverDetailsContentItemTitle}>
                <Text style={driverDetailsContentItemTitleText}>
                  <Feather name="phone" size={14} color="#888" />
                  Phone
                </Text>
                <Text style={driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={driverDetailsContentItemValue}>
                <Text style={driverDetailsContentItemValueText}>
                  {driverData?.phone2}
                </Text>
              </View>
            </View>
          </View>
          <View style={[driverDetailsContent, { flex: 4.3 }]}>
            <View style={driverDetailsContentItem}>
              <View style={driverDetailsContentItemTitle}>
                <Text style={driverDetailsContentItemTitleText}>
                  Licence Number
                </Text>
                <Text style={driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={driverDetailsContentItemValue}>
                <Text style={driverDetailsContentItemValueText}>
                  {driverData?.created_at?.split("T")[0]}
                </Text>
              </View>
            </View>
            <View style={driverDetailsContentItem}>
              <View style={driverDetailsContentItemTitle}>
                <Text style={driverDetailsContentItemTitleText}>
                  Start Date
                </Text>
                <Text style={driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={driverDetailsContentItemValue}>
                <Text style={driverDetailsContentItemValueText}>
                  {driverData?.start_date?.split("T")[0]}
                </Text>
              </View>
            </View>
            <View style={driverDetailsContentItem}>
              <View style={driverDetailsContentItemTitle}>
                <Text style={driverDetailsContentItemTitleText}>
                  Expiry Date
                </Text>
                <Text style={driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={driverDetailsContentItemValue}>
                <Text style={driverDetailsContentItemValueText}>
                  {driverData?.expiry_date?.split("T")[0]}
                </Text>
              </View>
            </View>
            <View style={driverDetailsContentItem}>
              <View style={driverDetailsContentItemTitle}>
                <Text style={driverDetailsContentItemTitleText}>Days Used</Text>
                <Text style={driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={driverDetailsContentItemValue}>
                <Text style={driverDetailsContentItemValueText}>
                  {driverData?.days_used}
                </Text>
              </View>
            </View>
            <View style={driverDetailsContentItem}>
              <View style={driverDetailsContentItemTitle}>
                <Text style={driverDetailsContentItemTitleText}>
                  Days Remaining
                </Text>
                <Text style={driverDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={driverDetailsContentItemValue}>
                <Text style={driverDetailsContentItemValueText}>
                  {driverData?.days_remaining}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={carDetailsContainer}>
          <View style={statsContainer}>
            <View style={statsItem}>
              <Text style={statsItemValue}>
                {carDetailsExtra?.issues_count || 0}
              </Text>
              <Text style={statsItemTitle}>Reported Issues</Text>
            </View>
            <View style={statsItem}>
              <Text style={statsItemValue}>20</Text>
              <Text style={statsItemTitle}>Violations</Text>
            </View>
            <View style={statsItem}>
              <Text style={statsItemValue}>2</Text>
              <Text style={statsItemTitle}>Current Breakdowns</Text>
            </View>
            <View style={statsItem}>
              <Text style={statsItemValue}>2</Text>
              <Text style={statsItemTitle}>Historical Breakdowns</Text>
            </View>
          </View>
          <View style={carDetailsContent}>
            <View style={carDetailsContentItem}>
              <View style={carDetailsContentItemTitle}>
                <Text style={carDetailsContentItemTitleText}>Reg Number</Text>
                <Text style={carDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={carDetailsContentItemValue}>
                <Text style={carDetailsContentItemValueText}>
                  {driverData?.car_details?.registration_number}
                </Text>
              </View>
            </View>
            <View style={carDetailsContentItem}>
              <View style={carDetailsContentItemTitle}>
                <Text style={carDetailsContentItemTitleText}>
                  Mileage First Used
                </Text>
                <Text style={carDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={carDetailsContentItemValue}>
                <Text style={carDetailsContentItemValueText}>
                  {carDetailsExtra?.driver?.mileage_first_used}
                </Text>
              </View>
            </View>
            <View style={carDetailsContentItem}>
              <View style={carDetailsContentItemTitle}>
                <Text style={carDetailsContentItemTitleText}>
                  Current Mileage
                </Text>
                <Text style={carDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={carDetailsContentItemValue}>
                <Text style={carDetailsContentItemValueText}>
                  {driverData?.car_details?.current_mileage}
                </Text>
              </View>
            </View>
            <View style={carDetailsContentItem}>
              <View style={carDetailsContentItemTitle}>
                <Text style={carDetailsContentItemTitleText}>
                  Mileage After Last Service
                </Text>
                <Text style={carDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={carDetailsContentItemValue}>
                <Text style={carDetailsContentItemValueText}>
                  {carDetailsExtra?.mileage_since_last_service}
                </Text>
              </View>
            </View>
            <View style={carDetailsContentItem}>
              <View style={carDetailsContentItemTitle}>
                <Text style={carDetailsContentItemTitleText}>
                  COF Days Remaining
                </Text>
                <Text style={carDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={carDetailsContentItemValue}>
                <Text style={carDetailsContentItemValueText}>
                  {carDetailsExtra?.cof_days_remaining}
                </Text>
              </View>
            </View>
            <View style={carDetailsContentItem}>
              <View style={carDetailsContentItemTitle}>
                <Text style={carDetailsContentItemTitleText}>
                  Insurance Days Remaining
                </Text>
                <Text style={carDetailsContentItemTitleText}>:</Text>
              </View>
              <View style={carDetailsContentItemValue}>
                <Text style={carDetailsContentItemValueText}>
                  {carDetailsExtra?.insurance_days_remaining}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
      <View style={styles.section}></View>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 20,
    width: screenWidth * 0.6,
    height: "100%",
    backgroundColor: "purple",
  },

  section: {
    flex: 1,
    height: 500,
    backgroundColor: "purple",
  },

  driverDetailsContainer: {
    flex: 0.7,
    alignItems: "center",
    flexDirection: "column",
    rowGap: 10,
    height: 600,
    backgroundColor: "#fff",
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

  carDetailsContainer: {
    flex: 1,
    alignItems: "center",
    flexDirection: "column",
    justifyContent: "flex-start",
    rowGap: 20,
    height: 600,
  },
  statsContainer: {
    flex: 0.2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 8,
    width: "100%",
    height: 80,
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    shadowColor: "#ccc",
    shadowOffset: { width: 3, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statsItem: {
    flex: 1,
    height: "90%",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#f8f9fa",
  },
  statsItemValue: {
    fontSize: 30,
    fontWeight: 400,
    color: "#2B3856",
  },
  statsItemTitle: {
    fontSize: 12,
    color: "#888",
  },
  carDetailsContent: {
    flex: 0.8,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    rowGap: 0,
    width: "100%",
    borderRadius: 15,
    backgroundColor: "#fff",
    shadowColor: "#ccc",
    shadowOffset: { width: 3, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    padding: 10,
  },

  carDetailsContentItem: {
    alignItems: "center",
    flexDirection: "row",
    columnGap: 10,
    width: "98%",
    height: 40,
    backgroundColor: "transparent",
    paddingVertical: 10,
    paddingHorizontal: 3,
  },

  carDetailsContentItemTitle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "30%",
    height: "100%",
  },

  carDetailsContentItemTitleText: {
    fontSize: 14,
    color: "#888",
  },

  carDetailsContentItemValue: {
    flexDirection: "row",
    alignItems: "center",
    width: "70%",
    height: "100%",
  },

  carDetailsContentItemValueText: {
    fontSize: 13,
    color: "#2B3856",
    marginRight: 5,
  },
});

export default DriverScreen;
