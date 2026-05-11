import { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";

type Driver = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  id?: number;
  user: {
    user_name?: string;
    email?: string;
    is_active?: boolean;
    id?: number;
    created_at?: string;
  };
  licence_duration?: number;
  days_used?: number;
  days_remaining?: number;
  start_date?: string;
  expiry_date?: string;
  car_details_id: 0;
  car_registration_number?: string;
  created_at?: string;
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

type CarDriverFormData = {
  car_details_id: number;
  driver_id: number;
  mileage_unit: string;
  mileage_first_used: number;
};

const CarDriverform = ({ Id, Purpose }: { Id: number; Purpose: string }) => {
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [selectedCar, setSelectedCar] = useState<CarDetails | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [cars, setCars] = useState<CarDetails[]>([]);
  const [carDriverFormData, setCarDriverFormData] = useState<CarDriverFormData>(
    {
      car_details_id: 0,
      driver_id: 0,
      mileage_unit: "km",
      mileage_first_used: 0,
    },
  );

  const getDrivers = async () => {
    try {
      const response = await api.get(`/driver/all_driver_and_their_cars/`);
      setDrivers(response.data);
    } catch (error) {
      console.error("Error fetching drivers:", error);
    }
  };

  const getAllCars = async () => {
    try {
      const response = await api.get(`/car_details/all_cars/`);
      setCars(response.data);
    } catch (error) {
      console.error("Error fetching cars:", error);
    }
  };

  const getCarDetails = async () => {
    try {
      const response = await api.get(`/car_details/this_car/${Id}/`);
      setSelectedCar(response.data);
    } catch (error) {
      console.error("Error fetching car details:", error);
    }
  };

  const getCarDriverData = async () => {
    try {
      const response = await api.get(`/driver/by_user/${Id}/`);
      setSelectedDriver(response.data);
      if (response.data.car_details_id) {
        await getCarDetails();
      }
    } catch (error) {
      console.error("Error fetching car-driver data:", error);
    }
  };

  // Sync selected driver when drivers are loaded or when car driver data is fetched
  useEffect(() => {
    if (selectedDriver && drivers.length > 0) {
      const driver = drivers.find((d) => d.id === selectedDriver.id);
      if (!driver) {
        // If selected driver is not in the list, add it temporarily
        const newDriverOption = {
          label: selectedDriver?.user?.user_name,
          value: selectedDriver?.id,
        };
        // Force re-render by updating state
        setDrivers((prev) => [...prev]);
      }
    }
  }, [selectedDriver, drivers]);

  // i hope this works

  useEffect(() => {
    getDrivers();
    getAllCars();
  }, []);

  useEffect(() => {
    if (Id) {
      getCarDriverData();
    }
  }, [Id]);

  const handleOnchange = (name: string, value: string | number) => {
    setCarDriverFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleCarChange = (value: number) => {
    const selected = cars.find((car) => car.id === value) || null;
    setSelectedCar(selected);
  };
  const handleDriverChange = (value: number) => {
    const selected = drivers.find((driver) => driver.id === value) || null;
    setSelectedDriver(selected);
  };

  // Build users options ensuring selected driver is always included
  const usersOptions = () => {
    const baseOptions = drivers.map((driver) => ({
      label: driver?.user?.user_name,
      value: driver?.id,
    }));

    // If there's a selected driver not in the list, add it
    if (selectedDriver && !drivers.find((d) => d.id === selectedDriver.id)) {
      return [
        ...baseOptions,
        {
          label: selectedDriver?.user?.user_name,
          value: selectedDriver?.id,
        },
      ];
    }
    return baseOptions;
  };

  // Build cars options ensuring selected car is always included
  const carsOptions = () => {
    const baseOptions = cars.map((car) => ({
      label: car?.registration_number,
      value: car?.id,
    }));

    // If there's a selected car not in the list, add it
    if (selectedCar && !cars.find((c) => c.id === selectedCar.id)) {
      return [
        ...baseOptions,
        {
          label: selectedCar?.registration_number,
          value: selectedCar?.id,
        },
      ];
    }
    return baseOptions;
  };

  const handleSubmit = async () => {
    try {
      const response = await api.post("/car-driver/", carDriverFormData);
      setCarDriverFormData(response.data);
      console.log("Form submitted successfully:", response.data);
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  const {
    subContainer,
    sectionContainer,
    fieldContainer,
    fieldText,
    textInput,
    formButton,
  } = styles;

  return (
    <View style={subContainer}>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Select a Car</Text>
          <DropDownList
            title="cars"
            selectedValue={selectedCar?.id}
            items={carsOptions()}
            onSelectItem={handleCarChange}
            style={[textInput, { width: "auto", minHeight: 30, zIndex: 10 }]}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Select a Driver</Text>
          <DropDownList
            title="drivers"
            selectedValue={selectedDriver?.id}
            items={usersOptions()}
            onSelectItem={handleDriverChange}
            style={[textInput, { width: "auto", minHeight: 30, zIndex: 10 }]}
          />
        </View>
      </View>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Mileage Unit</Text>
          <TextInput
            style={textInput}
            value={carDriverFormData.mileage_unit}
            onChangeText={(text) => handleOnchange("mileage_unit", text)}
            placeholder="mileage unit"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Starting Mileage</Text>
          <TextInput
            style={textInput}
            value={carDriverFormData.mileage_first_used.toString()}
            onChangeText={(text) =>
              handleOnchange("mileage_first_used", parseInt(text) || 0)
            }
            placeholder="starting mileage"
          />
        </View>
      </View>
      <TouchableOpacity style={formButton} onPress={() => handleSubmit()}>
        <Text style={{ color: "white", fontSize: 15 }}>Submit</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 15,
    width: 450,
    height: 450,
    marginTop: 15,
    marginBottom: 25,
    paddingVertical: 10,
    paddingHorizontal: 0,
    backgroundColor: "transparent",
  },

  sectionContainer: {
    flex: 0.8,
    flexDirection: "column",
    justifyContent: "space-evenly",
    rowGap: 1,
    columnGap: 2,
    width: "95%",
    height: 150,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  fieldContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "space-between",
    width: "100%",
    height: 80,
    padding: 5,
    borderRadius: 10,
    backgroundColor: "white",
  },
  fieldText: {
    color: "#060c1aff",
    fontSize: 14,
    width: "100%",
    height: 20,
  },
  titleText: {
    fontSize: 14,
  },
  textInput: {
    width: "100%",
    height: 30,
    color: "#3d474eff",
    fontSize: 13,
    backgroundColor: "#f8f9fa",
    borderColor: "transparent",
    borderWidth: 1,
    borderRadius: 10,
  },

  formButton: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    color: "white",
    paddingVertical: 5,
    paddingHorizontal: 40,
    backgroundColor: "#0b0c0eff",
    borderRadius: 15,
    marginTop: 5,
    marginBottom: 15,
  },
});
export default CarDriverform;
