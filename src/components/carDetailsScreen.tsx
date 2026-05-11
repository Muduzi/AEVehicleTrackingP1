import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import api from "./api";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;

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

type Driver = {
  car_details_id?: number;
  user_id?: number;
  mileage_unit?: string;
  mileage_first_used?: number;
  mileage_last_used?: number;
  last_used?: string;
  id?: number;
  created_at?: string;
};

const CarDetailsScreen = ({ carId }: { carId: number }) => {
  const router = useRouter();

  const [carDetails, setCarDetails] = useState<CarDetails>();
  const [driver, setDriver] = useState<Driver>({
    car_details_id: 0,
    user_id: 0,
    mileage_unit: "",
    mileage_first_used: 0,
    mileage_last_used: 0,
    last_used: "",
    id: 0,
    created_at: "",
  });

  const getDriver = async (id: number) => {
    try {
      const response = await api.get(`/driver/by_car_details/${id}`);
      setDriver(response.data);
    } catch (error) {
      console.log(`failed to get the driver:::::::::${error}`);
    }
  };

  const getCarDetails = async (id: number) => {
    try {
      const response = await api.get(`/car_details/this_car/${id}/`);
      setCarDetails(response.data);
      getDriver(response.data.id);
    } catch (error) {
      console.error("Error fetching car details:", error);
    }
  };

  useEffect(() => {
    getCarDetails(carId);
  }, [carId]);

  const {
    subContainer,
    avatarAndInfo1,
    carAvatar,
    carInfo1,
    info1TextContainer,
    info1Title,
    info1Information,
    sectionContainer,
    sectionTitleContainer,
    sectionTitleContainerText,
    sectionItems,
    sectionItem,
    sectionItemTitle,
    sectionItemTitleText,
    sectionItemContent,
    sectionItemContentText,
    carDetailsSection,
    carDetailsSectionItems,
    carDetailsSectionItem,
    carDetailsSectionItemTitle,
    carDetailsSectionItemTitleText,
    carDetailsSectionTitle,
    carDetailsSectionTitleText,
    carDetailsSectionItemContent,
    carDetailsSectionItemContentText,
  } = styles;

  const gotoCarDetailsForm = () => {
    router.push({
      pathname: "../editCarDetails/[id]",
      params: { id: carId },
    });
  };

  return (
    <View style={subContainer}>
      <View style={avatarAndInfo1}>
        <View style={carAvatar}>
          <Image
            source={require("C:/Users/DELL/AEVehicleTrackingUI/src/assets/toyotaHilux.jpeg")}
            resizeMode="stretch"
            style={{ width: "98%", height: "100%", borderRadius: 10 }}
          />
        </View>
        <View style={carInfo1}>
          <Pressable onPress={gotoCarDetailsForm} style={info1TextContainer}>
            <Text style={info1Title}>Reg No</Text>
            <Text style={info1Information}>
              : {carDetails?.registration_number}
            </Text>
          </Pressable>
          <Pressable onPress={gotoCarDetailsForm} style={info1TextContainer}>
            <Text style={info1Title}>Project</Text>
            <Text style={info1Information}>: {carDetails?.project?.name}</Text>
          </Pressable>
          <Pressable onPress={gotoCarDetailsForm} style={info1TextContainer}>
            <Text style={info1Title}>Driver</Text>
            <Text style={info1Information}>
              : {carDetails?.driver?.user?.user_name}
            </Text>
          </Pressable>
          <View style={sectionContainer}>
            <View style={sectionTitleContainer}>
              <Text style={sectionTitleContainerText}>Mileage</Text>
            </View>
            <View style={sectionItems}>
              <Pressable onPress={gotoCarDetailsForm} style={sectionItem}>
                <View style={sectionItemContent}>
                  <Text style={sectionItemContentText}>
                    {carDetails?.current_mileage}
                  </Text>
                </View>
                <View style={sectionItemTitle}>
                  <Text style={sectionItemTitleText}>Current</Text>
                </View>
              </Pressable>
              <Pressable onPress={gotoCarDetailsForm} style={sectionItem}>
                <View style={sectionItemContent}>
                  <Text style={sectionItemContentText}>
                    {" "}
                    {Number(carDetails?.current_mileage) -
                      Number(carDetails?.mileage_since_last_service)}
                  </Text>
                </View>
                <View style={sectionItemTitle}>
                  <Text style={sectionItemTitleText}>Recent Service</Text>
                </View>
              </Pressable>
              <Pressable onPress={gotoCarDetailsForm} style={sectionItem}>
                <View style={sectionItemContent}>
                  <Text style={sectionItemContentText}>
                    {carDetails?.mileage_since_last_service}
                  </Text>
                </View>
                <View style={sectionItemTitle}>
                  <Text style={sectionItemTitleText}>Since Recent Service</Text>
                </View>
              </Pressable>
            </View>
          </View>
          <View style={sectionContainer}>
            <View style={sectionTitleContainer}>
              <Text style={sectionTitleContainerText}>
                COF & Isurance Exp dates
              </Text>
            </View>
            <View style={sectionItems}>
              <Pressable onPress={gotoCarDetailsForm} style={sectionItem}>
                <View style={sectionItemContent}>
                  <Text style={sectionItemContentText}>
                    {" "}
                    {carDetails?.cof_days_remaining}
                  </Text>
                </View>
                <View style={sectionItemTitle}>
                  <Text style={sectionItemTitleText}>COF Days Remaining</Text>
                </View>
              </Pressable>
              <Pressable onPress={gotoCarDetailsForm} style={sectionItem}>
                <View style={sectionItemContent}>
                  <Text style={sectionItemContentText}>
                    {" "}
                    {carDetails?.insurance_days_remaining}
                  </Text>
                </View>
                <View style={sectionItemTitle}>
                  <Text style={sectionItemTitleText}>
                    Insurance Days Remaining
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      <View style={carDetailsSection}>
        <View style={carDetailsSectionTitle}>
          <Text style={carDetailsSectionTitleText}>Car Details</Text>
        </View>
        <View style={carDetailsSectionItems}>
          <View style={carDetailsSectionItem}>
            <View style={carDetailsSectionItemTitle}>
              <Text style={carDetailsSectionItemTitleText}>Brand</Text>
            </View>
            <View style={carDetailsSectionItemContent}>
              <Text style={carDetailsSectionItemContentText}>
                : {carDetails?.car.brand_name}
              </Text>
            </View>
          </View>
          <View style={carDetailsSectionItem}>
            <View style={carDetailsSectionItemTitle}>
              <Text style={carDetailsSectionItemTitleText}>Model Name</Text>
            </View>
            <View style={carDetailsSectionItemContent}>
              <Text style={carDetailsSectionItemContentText}>
                : {carDetails?.car.model_name}
              </Text>
            </View>
          </View>
          <View style={carDetailsSectionItem}>
            <View style={carDetailsSectionItemTitle}>
              <Text style={carDetailsSectionItemTitleText}>Model Code</Text>
            </View>
            <View style={carDetailsSectionItemContent}>
              <Text style={carDetailsSectionItemContentText}>
                : {carDetails?.car.model_code}
              </Text>
            </View>
          </View>
          <View style={carDetailsSectionItem}>
            <View style={carDetailsSectionItemTitle}>
              <Text style={carDetailsSectionItemTitleText}>Model Year</Text>
            </View>
            <View style={carDetailsSectionItemContent}>
              <Text style={carDetailsSectionItemContentText}>
                : {carDetails?.car?.year_of_make?.split("T")[0]}
              </Text>
            </View>
          </View>
          <View style={carDetailsSectionItem}>
            <View style={carDetailsSectionItemTitle}>
              <Text style={carDetailsSectionItemTitleText}>Chassis Number</Text>
            </View>
            <View style={carDetailsSectionItemContent}>
              <Text style={carDetailsSectionItemContentText}>
                : {carDetails?.car?.chassis_number}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={carDetailsSection}>
        <View style={carDetailsSectionTitle}>
          <Text style={carDetailsSectionTitleText}>Car Details</Text>
        </View>
        <View style={carDetailsSectionItems}>
          <View style={carDetailsSectionItem}>
            <View style={carDetailsSectionItemTitle}>
              <Text style={carDetailsSectionItemTitleText}>Engine Version</Text>
            </View>
            <View style={carDetailsSectionItemContent}>
              <Text style={carDetailsSectionItemContentText}>
                : {carDetails?.car?.engine_version}
              </Text>
            </View>
          </View>
          <View style={carDetailsSectionItem}>
            <View style={carDetailsSectionItemTitle}>
              <Text style={carDetailsSectionItemTitleText}>Engine Number</Text>
            </View>
            <View style={carDetailsSectionItemContent}>
              <Text style={carDetailsSectionItemContentText}>
                : {carDetails?.car?.engine_number}
              </Text>
            </View>
          </View>
          <View style={carDetailsSectionItem}>
            <View style={carDetailsSectionItemTitle}>
              <Text style={carDetailsSectionItemTitleText}>Engine Size</Text>
            </View>
            <View style={carDetailsSectionItemContent}>
              <Text style={carDetailsSectionItemContentText}>
                : {carDetails?.car?.engine_size}
              </Text>
            </View>
          </View>
          <View style={carDetailsSectionItem}>
            <View style={carDetailsSectionItemTitle}>
              <Text style={carDetailsSectionItemTitleText}>Transmission</Text>
            </View>
            <View style={carDetailsSectionItemContent}>
              <Text style={carDetailsSectionItemContentText}>
                : {carDetails?.car?.transmission}
              </Text>
            </View>
          </View>
          <View style={carDetailsSectionItem}>
            <View style={carDetailsSectionItemTitle}>
              <Text style={carDetailsSectionItemTitleText}>Drive System</Text>
            </View>
            <View style={carDetailsSectionItemContent}>
              <Text style={carDetailsSectionItemContentText}>
                : {carDetails?.car.drive_system}
              </Text>
            </View>
          </View>
          <View style={carDetailsSectionItem}>
            <View style={carDetailsSectionItemTitle}>
              <Text style={carDetailsSectionItemTitleText}>Fuel Type</Text>
            </View>
            <View style={carDetailsSectionItemContent}>
              <Text style={carDetailsSectionItemContentText}>
                : {carDetails?.car.fuel_type}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    flexWrap: "wrap",
    position: "relative",
    columnGap: 20,
    width: screenWidth,
    height: "50%",
    marginHorizontal: 5,
    padding: 10,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  carAvatarAndInfo: {
    flexGrow: 0,
    flexShrink: 0.3,
    flexBasis: "40%",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    justifyContent: "space-around",
    position: "relative",
    height: "100%",
    backgroundColor: "white",
    borderWidth: 0,
    borderColor: "gray",
    borderRadius: 10,
  },

  avatarAndInfo1: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-around",
    position: "relative",
    width: "35%",
    height: "100%",
    backgroundColor: "white",
    paddingVertical: 7,
    paddingHorizontal: 3,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  carAvatar: {
    flex: 0.4,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "98%",
    // backgroundColor: "pink",
  },

  carInfo1: {
    flex: 0.58,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "space-between",
    width: "98%",
    rowGap: 2,
    // backgroundColor: "gray",
    borderRadius: 10,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },

  info1TextContainer: {
    flex: 0.15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    // backgroundColor: "green",
  },
  info1Title: {
    width: "20%",
    color: "#2B3856",
    fontSize: 15,
    fontFamily: "Times New Roman",
    fontWeight: 500,
  },
  info1Information: {
    width: "70%",
    color: "black",
    fontSize: 13,
  },

  sectionContainer: {
    flex: 0.4,
    flexDirection: "column",
    flexWrap: "wrap",
    alignItems: "flex-start",
    justifyContent: "space-between",
    width: "100%",
    // backgroundColor: "blue",
  },
  sectionTitleContainer: {
    flex: 0.3,
    width: "100%",
    // backgroundColor: "cyan",
  },
  sectionTitleContainerText: {
    color: "#2B3856",
    fontSize: 15,
    fontFamily: "Times New Roman",
    fontWeight: "500",
  },
  sectionItems: {
    flex: 0.8,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    columnGap: 2,
    width: "100%",
    // backgroundColor: "purple",
    margin: 2,
  },
  sectionItem: {
    minWidth: "33%",
    maxWidth: "auto",
    height: "100%",
    padding: 1,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E4E6EB",
    // backgroundColor: "pink",
  },
  sectionItemTitle: {
    flex: 0.4,
    alignItems: "flex-start",
    justifyContent: "center",
    width: "100%",
    backgroundColor: "#E4E6EB",
    borderRadius: 15,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  sectionItemTitleText: {
    // color: "white",
    fontSize: 12,
    fontFamily: "Times New Roman",
    marginLeft: 10,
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
    color: "black",
    marginLeft: 20,
    // backgroundColor: "orange",
  },

  carDetailsSection: {
    flex: 0.5,
    width: "30%",
    minHeight: 250,
    maxHeight: "auto",
    backgroundColor: "#ffffff",
    borderRadius: 15,
    paddingVertical: 10,
    paddingHorizontal: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  carDetailsSectionTitle: {
    flex: 0.3,
    width: "100%",
    height: 30,
    alignItems: "flex-start",
    justifyContent: "center",
    marginBottom: 10,
    backgroundColor: "#E4E6EB",
    borderColor: "#E4E6EB",
    borderWidth: 1,
    borderRadius: 10,
  },
  carDetailsSectionTitleText: {
    color: "#2B3856",
    fontSize: 17,
    fontFamily: "Times New Roman",
    fontWeight: "500",
    marginLeft: 5,
  },
  carDetailsSectionItems: {
    flex: 0.7,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    width: "100%",
    rowGap: 5,
  },
  carDetailsSectionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    columnGap: 2,
    width: "100%",
    height: 25,
    // backgroundColor: "#E4E6EB",
    borderRadius: 15,
  },
  carDetailsSectionItemTitle: {
    minWidth: "30%",
    maxWidth: "50%",
    height: "100%",
    alignItems: "flex-start",
    justifyContent: "center",
    // backgroundColor: "blue",
    borderRadius: 15,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  carDetailsSectionItemTitleText: {
    color: "#2B3856",
    fontSize: 13,
    fontWeight: "500",
    fontFamily: "Times New Roman",
    marginLeft: 10,
  },
  carDetailsSectionItemContent: {
    minWidth: "50%",
    maxWidth: "70%",
    height: "100%",
    alignItems: "flex-start",
    justifyContent: "center",
    // backgroundColor: "blue",
    borderRadius: 15,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  carDetailsSectionItemContentText: {
    width: "100%",
    height: "auto",
    fontSize: 13,
  },
});
export default CarDetailsScreen;
