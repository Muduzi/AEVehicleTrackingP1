import { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  View
} from "react-native";
import { BarChart, PieChart } from "react-native-gifted-charts";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../api";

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
  created_at?: string;
};

type ServiceSchedule = {
  car_details_id?: number;
  mileage?: number;
  date?: string;
  location?: string;
  car_details: CarDetails;
  status: boolean;
  breakdown: {
    service_schedule_id?: number;
    status?: boolean;
    breakdown_from?: string;
    breakdown_to?: string;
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
      id: 0;
      created_at: "2026-03-25T09:40:31.277Z";
    };
    issues: [
      {
        car_details_id: 0;
        issue: "string";
        description: "string";
        diagnosis: "string";
        solution: "string";
        score: 0;
        breakdown_id: 0;
        id: 0;
        created_at: "2026-03-25T09:40:31.278Z";
      },
    ];
    id: 0;
    created_at: "2026-03-25T09:40:31.278Z";
  };
  service: {
    provider_id?: number;
    car_details_id?: number;
    mileage_unit?: string;
    mileage_on_delivery?: number;
    mileage_on_pickup?: number;
    total_cost?: number;
    start_date?: string;
    finish_date?: string;
    provider: {
      provider_type?: string;
      name?: string;
      email?: string;
      contact1?: string;
      contact2?: string;
      notes?: string;
      id?: number;
      created_at?: string;
    };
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
        leader_id?: number;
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
      created_at?: string;
    };
    id: 0;
    created_at?: string;
  };
  id: number;
  created_at?: string;
};

type Breakdown = {
  service_schedule_id?: number;
  status: true;
  breakdown_from?: string;
  breakdown_to?: string;
  car_details: CarDetails;
  issues: [
    {
      car_details_id?: number;
      issue?: string;
      description?: string;
      diagnosis?: string;
      solution?: string;
      score?: number;
      breakdown_id?: number;
      id?: number;
      created_at?: string;
    },
  ];
  id?: number;
  created_at?: string;
  service_schedule: {
    car_details_id?: number;
    mileage?: number;
    date?: string;
    location?: string;
    car_details: CarDetails;
    status: boolean;
    id?: number;
    created_at?: string;
  };
};

type FleetHealth = {
  cars_count?: number;
  breakdown_count?: number;
  close_to_service?: number;
  overdue_for_service?: number;
};

const MainDashboard = () => {
  const [mainChartWidth, setMianChartWidth] = useState(0);
  const [mainChartHeight, setMianChartHeight] = useState(0);
  const [serviceSchedule, setServiceSchedule] = useState<ServiceSchedule[]>([]);
  const [fleetCurrnetBreakdowns, setFleetCurrnetBreakdowns] = useState<
    Breakdown[]
  >([]);
  const [fleetHealth, setFleetHealth] = useState<FleetHealth>();
  const [operationalCars, setOperationalCars] = useState<number>(0);

  const getBreakdown = async () => {
    try {
      const response = await api.get(
        `/car_breakdown/fleets_current_breakdowns`,
      );

      setFleetCurrnetBreakdowns(response.data);
    } catch (error) {
      console.log(`error trying to get breakdown: ${error}`);
    }
  };

  const getFleetHealth = async () => {
    try {
      const response = await api.get("/statistics/fleet_health");
      setFleetHealth(response.data);
    } catch (error) {
      console.log(`error trying to get breakdown: ${error}`);
    }
  };

  useEffect(() => {
    getBreakdown();
    getFleetHealth();
  }, []);

  useEffect(() => {
    if (fleetHealth) {
      setOperationalCars(
        (fleetHealth?.cars_count ?? 0) - (fleetHealth?.breakdown_count ?? 0),
      );
    }
  }, [fleetHealth]);

  const barData = [
    { value: 250, label: "Howen" },
    { value: 745, label: "Airtel" },
    { value: 320, label: "P North" },
    { value: 600, label: "P South" },
    { value: 256, label: "Nokia" },
    { value: 300, label: "Huwaei" },
  ];

  const operationalVsObBreakdownPie = [
    { value: fleetHealth?.breakdown_count ?? 0, color: "white", label: "gray" },
    { value: operationalCars ?? 0, color: "#2B3856", label: "gray" },
  ];

  const dueForServiceVsVehicleCount = [
    {
      value: fleetHealth?.overdue_for_service ?? 0,
      color: "white",
      label: "gray",
    },
    { value: operationalCars ?? 0, color: "#2B3856", label: "gray" },
  ];

  const renderOnbreakdown = ({ item }: { item: Breakdown }) => {
    return (
      <View style={section2BodyRow}>
        <Text style={section2BodyCell}>
          {item.car_details?.registration_number}
        </Text>
        <Text style={section2BodyCell}>
          {item.car_details?.car?.brand_name}
        </Text>
        <Text style={section2BodyCell}>{item?.issues.length}</Text>
        <Text style={section2BodyCell}>
          {item.service_schedule?.date?.split("T")[0]}
        </Text>
      </View>
    );
  };

  const renderExpensesOnParts = ({ item }: { item: ServiceSchedule }) => {
    return (
      <View style={section2BodyRow}>
        <Text style={section2BodyCell}>{item.id}</Text>
        <Text style={section2BodyCell}>{item.created_at}</Text>
        <Text style={section2BodyCell}>{item.id}</Text>
        <Text style={section2BodyCell}>{item.id}</Text>
      </View>
    );
  };

  const {
    subContainer,
    container1,
    section1,
    statsTextMain,
    statsTextSub,
    statsTextSubSub,
    pieChartContainer,
    statsTextMainContent,
    statsTextMainTitle,
    statsTextSubContent,
    statsTextSubTitle,
    section2,
    section2HeaderRow,
    section2HeaderCell,
    section2Body,
    section2BodyRow,
    section2BodyCell,
    sectionTitle,
    sectionTitleText,
    subSectionTitle,
    subSectionTitleText,
    container2,
    expensesGraph,
    expensesTable,
    expensesHeaderRow,
    expensesHeaderCell,
    expensesBody,
    expensesBodyRow,
    expensesBodyCell,
  } = styles;
  return (
    <SafeAreaView style={subContainer}>
      <View style={container1}>
        <View
          style={[sectionTitle, { alignSelf: "flex-start", marginLeft: 6 }]}
        >
          <Text style={sectionTitleText}>Fleet Health Overview</Text>
        </View>
        <View style={section1}>
          <View style={statsTextMain}>
            <Text style={statsTextMainContent}>
              {fleetHealth?.cars_count ?? 0}
            </Text>
            <Text style={statsTextMainTitle}>All Vehicle</Text>
          </View>
          <View style={statsTextSub}>
            <View style={statsTextSubSub}>
              <Text style={statsTextSubContent}>
                {fleetHealth?.breakdown_count ?? 0}
              </Text>
              <Text style={statsTextSubTitle}>Breakdown</Text>
            </View>
            <View style={statsTextSubSub}>
              <Text style={statsTextSubContent}>{operationalCars}</Text>
              <Text style={statsTextSubTitle}>Operaional</Text>
            </View>
          </View>
          <View style={pieChartContainer}>
            <PieChart
              donut
              data={operationalVsObBreakdownPie}
              radius={50}
              innerRadius={30}
              innerCircleBorderWidth={1}
              innerCircleBorderColor={"gray"}
              innerCircleColor={"#f8f9fa"}
            />
          </View>
        </View>
        <View
          style={[
            subSectionTitle,
            ,
            { alignSelf: "flex-start", marginLeft: 6 },
          ]}
        >
          <Text style={subSectionTitleText}>On Breakdown</Text>
        </View>
        <View style={section2}>
          <View style={section2HeaderRow}>
            <Text style={section2HeaderCell}>Reg No</Text>
            <Text style={section2HeaderCell}>Project</Text>
            <Text style={section2HeaderCell}>Issues</Text>
            <Text style={section2HeaderCell}>Service Date</Text>
          </View>
          <FlatList
            style={section2Body}
            data={fleetCurrnetBreakdowns}
            renderItem={renderOnbreakdown}
            keyExtractor={(item, index) =>
              item.id?.toString() || index.toString()
            }
          />
        </View>
      </View>
      <View style={container2}>
        <View style={sectionTitle}>
          <Text style={[sectionTitleText, { fontSize: 20, fontWeight: 600 }]}>
            Expenses Per Project
          </Text>
        </View>
        <View
          style={expensesGraph}
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            setMianChartWidth(width);
            setMianChartHeight(height);
          }}
        >
          <BarChart
            horizontalRulesStyle={false}
            width={mainChartWidth - 80}
            height={mainChartHeight - 50}
            barWidth={35}
            spacing={25}
            noOfSections={8}
            barBorderRadius={4}
            frontColor="#2B3856"
            showGradient={false}
            gradientColor={"#8996b6"}
            data={barData}
            yAxisThickness={0}
            yAxisTextStyle={{ fontSize: 13, color: "gray" }}
            xAxisThickness={0}
            xAxisLabelTextStyle={{ fontSize: 13, color: "gray" }}
            sideWidth={30}
            isAnimated={false}
            isThreeD={false}
          />
        </View>
        <View style={sectionTitle}>
          <Text style={[sectionTitleText, { fontSize: 17, fontWeight: 600 }]}>
            Expenses Breakdown
          </Text>
        </View>
        <View style={expensesTable}>
          <View style={expensesHeaderRow}>
            <Text style={expensesHeaderCell}>Project</Text>
            <Text style={expensesHeaderCell}>Batteries</Text>
            <Text style={expensesHeaderCell}>Tires</Text>
            <Text style={expensesHeaderCell}>Others</Text>
            <Text style={expensesHeaderCell}>Total Cost</Text>
          </View>
          <FlatList
            style={section2Body}
            data={fleetCurrnetBreakdowns}
            renderItem={renderOnbreakdown}
            keyExtractor={(item, index) =>
              item.id?.toString() || index.toString()
            }
          />
        </View>
      </View>
      <View style={container1}>
        <View style={[sectionTitle, { alignSelf: "flex-end", marginRight: 6 }]}>
          <Text style={sectionTitleText}>Service Overview</Text>
        </View>
        <View style={section1}>
          <View style={pieChartContainer}>
            <PieChart
              donut
              data={dueForServiceVsVehicleCount}
              radius={50}
              innerRadius={30}
              innerCircleBorderWidth={1}
              innerCircleBorderColor={"gray"}
              innerCircleColor={"#f8f9fa"}
            />
          </View>
          <View style={statsTextSub}>
            <View style={statsTextSubSub}>
              <Text style={statsTextSubContent}>
                {fleetHealth?.overdue_for_service ?? 0}
              </Text>
              <Text style={statsTextSubTitle}>Overdue</Text>
            </View>
            <View style={statsTextSubSub}>
              <Text style={statsTextSubContent}>
                {fleetHealth?.close_to_service ?? 0}
              </Text>
              <Text style={statsTextSubTitle}>Close to Service</Text>
            </View>
          </View>
          <View style={statsTextMain}>
            <Text style={statsTextMainContent}>
              {fleetHealth?.close_to_service ?? 0}
            </Text>
            <Text style={statsTextMainTitle}>Due for Service</Text>
          </View>
        </View>

        <View
          style={[subSectionTitle, { alignSelf: "flex-end", marginRight: 6 }]}
        >
          <Text style={subSectionTitleText}>SpareParts Costs</Text>
        </View>
        <View style={section2}>
          <View style={section2HeaderRow}>
            <Text style={section2HeaderCell}>SparePart</Text>
            <Text style={section2HeaderCell}>Qnt</Text>
            <Text style={section2HeaderCell}>Cost</Text>
            <Text style={section2HeaderCell}>Total Cost</Text>
          </View>
          <FlatList
            style={section2Body}
            data={fleetCurrnetBreakdowns}
            renderItem={renderOnbreakdown}
            keyExtractor={(item, index) =>
              item.id?.toString() || index.toString()
            }
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "center",
    flexWrap: "wrap",
    position: "relative",
    columnGap: 10,
    width: screenWidth,
    height: screenHeight,
    padding: 10,
    // backgroundColor: "green",
  },

  container1: {
    flex: 0.3,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    rowGap: 5,
    position: "relative",
    height: 550,
    backgroundColor: "white",
    borderRadius: 10,
  },

  sectionTitle: {
    flex: 0.06,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "auto",
    textAlign: "center",
    // backgroundColor: "#E4E6EB",
    paddingVertical: 2,
    paddingHorizontal: 5,
    borderRadius: 10,
    marginTop: 6,
  },
  sectionTitleText: {
    fontSize: 17,
    fontWeight: 500,
    fontFamily: "TimesNewRoman",
    color: "#2B3856",
  },
  section1: {
    flex: 0.25,
    flexWrap: "wrap",
    width: "95%",
    borderRadius: 15,
    backgroundColor: "#f8f9fa",
    padding: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  subSectionTitle: {
    flex: 0.05,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "auto",
    textAlign: "center",
    // backgroundColor: "#E4E6EB",
    paddingVertical: 2,
    paddingHorizontal: 5,
    borderRadius: 10,
    marginTop: 6,
  },
  subSectionTitleText: {
    fontSize: 16,
    fontWeight: 500,
    fontFamily: "TimesNewRoman",
    color: "#2B3856",
  },
  statsTextMain: {
    alignItems: "center",
    justifyContent: "center",
    width: "30%",
    height: "100%",
    // backgroundColor: "lightgreen",
  },
  statsTextMainContent: {
    fontSize: 50,
    color: "#2B3856",
  },
  statsTextMainTitle: {
    textAlign: "center",
    width: "100%",
    fontSize: 12,
    color: "#6b6b6d",
  },
  statsTextSub: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "40%",
    height: "100%",
    // backgroundColor: "pink",
  },
  statsTextSubSub: {
    alignItems: "center",
    width: "100%",
    height: "50%",
    // backgroundColor: "green",
  },
  statsTextSubContent: {
    textAlign: "center",
    width: "100%",
    fontSize: 25,
    color: "#2B3856",
  },
  statsTextSubTitle: {
    textAlign: "center",
    width: "100%",
    fontSize: 12,
    color: "#6b6b6d",
  },
  pieChartContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: "30%",
    height: "100%",
    // backgroundColor: "skyblue",
  },

  section2: {
    flex: 0.62,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "95%",
    padding: 1,
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
  },

  section2HeaderRow: {
    flex: 0.09,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    columnGap: 5,
    width: "100%",
    backgroundColor: "#E4E6EB",
    borderRadius: 10,
    borderBottomStartRadius: 0,
    borderBottomEndRadius: 0,
    padding: 1,
    textAlignVertical: "center",
  },
  section2HeaderCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    backgroundColor: "#E4E6EB",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 400,
    color: "#2B3856",
    marginLeft: 2,
  },

  section2Body: {
    flex: 0.6,
    width: "100%",
    backgroundColor: "#f8f9fa",
    borderRadius: 15,
    borderTopStartRadius: 0,
    borderTopEndRadius: 0,
    padding: 5,
    overflowY: "auto",
  },
  section2BodyRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    height: 30,
  },
  section2BodyCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "auto",
    height: "100%",
    color: "gray",
    fontSize: 13,
    paddingHorizontal: 5,
    paddingVertical: 5,
  },
  container2: {
    flex: 0.4,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    rowGap: 5,
    position: "relative",
    height: 550,
    backgroundColor: "white",
    borderRadius: 10,
    marginBottom: 100,
  },
  expensesGraph: {
    flex: 0.5,
    width: "96%",
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: "white",
  },
  expensesTable: {
    flex: 0.5,
    width: "96%",
    borderRadius: 10,
    backgroundColor: "#f8f9fa",
    marginBottom: 10,
  },

  expensesHeaderRow: {
    flex: 0.14,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    columnGap: 5,
    width: "100%",
    backgroundColor: "#E4E6EB",
    borderRadius: 10,
    borderBottomStartRadius: 0,
    borderBottomEndRadius: 0,
    padding: 1,
    textAlignVertical: "center",
  },
  expensesHeaderCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    backgroundColor: "#E4E6EB",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 400,
    color: "#2B3856",
    marginLeft: 2,
  },
  expensesBody: {
    flex: 0.6,
    width: "100%",
    backgroundColor: "#f8f9fa",
    borderRadius: 15,
    borderTopStartRadius: 0,
    borderTopEndRadius: 0,
    padding: 5,
    overflowY: "auto",
  },
  expensesBodyRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    height: 30,
  },
  expensesBodyCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "auto",
    height: "100%",
    color: "gray",
    fontSize: 13,
    paddingHorizontal: 5,
    paddingVertical: 5,
  },
});
export default MainDashboard;
