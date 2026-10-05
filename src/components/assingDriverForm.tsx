import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  created_at?: string;
};

type Car = {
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

type Project = {
  name?: string;
  description?: string;
  leader_id?: number;
  status?: boolean;
  start?: string;
  end?: string;
  leader: User;
  id?: number;
  created_at?: string;
  updated_at?: string;
};

type CarDriver = {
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
  car: Car;
  project: Project;
  driver: {
    car_details_id?: number;
    driver_id?: number;
    driver: {
      user_id?: number;
      phone1?: string;
      phone2?: string;
      user: {
        user_name?: string;
        email?: string;
        is_active?: boolean;
        id?: number;
        created_at?: string;
      };
      created_at?: string;
    };
    mileage_unit?: string;
    mileage_first_used?: number;
    mileage_last_used?: number;
    cars_driven?: number;
    service_count?: number;
    service_cost?: number;
    created_at?: string;
  };
  issues_count?: number;
  mileage_since_last_service?: number;
  cof_days_remaining?: number;
  insurance_days_remaining?: number;
  id?: number;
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
  car: Car;
  project: Project;
  driver: CarDriver;
  issues_count?: number;
  mileage_since_last_service?: number;
  cof_days_remaining?: number;
  insurance_days_remaining?: number;
  id?: number;
  created_at?: string;
};

type Driver = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  user: User;
  licence_duration?: number;
  days_used?: number;
  days_remaining?: number;
  start_date?: string;
  expiry_date?: string;
  car_details: CarDetails;
  created_at?: string;
};

type CarDriverFormData = {
  car_details_id?: number;
  driver_id?: number;
};

const CarDriverform = ({ Id, Purpose }: { Id: number; Purpose: string }) => {
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [selectedCar, setSelectedCar] = useState<CarDriver | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [cars, setCars] = useState<CarDriver[]>([]);
  const [carDriverFormData, setCarDriverFormData] = useState<CarDriverFormData>(
    {
      car_details_id: 0,
      driver_id: Id,
    },
  );

  const getDrivers = async () => {
    try {
      const response = await api.get(`/driver/all_driver_and_their_cars/`);
      setDrivers(response.data);
    } catch (error) {
      alert(`Error fetching drivers: ${error}`);
    }
  };

  const getAllCars = async () => {
    try {
      const response = await api.get(`/car_details/all_cars/`);
      setCars(response.data);
    } catch (error) {
      alert(`Error fetching cars: ${error}`);
    }
  };

  const getCarDetails = async (id: number) => {
    try {
      const response = await api.get(`/car_details/this_car/${id}/`);
      setSelectedCar(response.data);
    } catch (error) {
      console.error("Error fetching car details:", error);
    }
  };

  const getDriverDetails = async (id: number) => {
    try {
      const response = await api.get(`/driver/by_user/${id}/`);
      setSelectedDriver(response.data);
      setCarDriverFormData((prevData) => ({
        ...prevData,
        driver_id: response.data.user_id ?? 0,
      }));
    } catch (error) {
      alert(`Error fetching driver data: ${error}`);
    }
  };

  const getCarDriverData = async (id: number) => {
    try {
      const response = await api.get(`/car_driver/by_driver/${id}/`);
      setCarDriverFormData(response.data);

      // Set the selected car if car_details_id exists
      if (response.data.car_details_id) {
        const selectedCarFromList = cars.find(
          (car) => car?.id === response.data.car_details_id,
        );
        if (selectedCarFromList) {
          setSelectedCar(selectedCarFromList);
        } else {
          // If car not in list, fetch it directly
          await getCarDetails(response.data.car_details_id);
        }
      }
    } catch (error) {
      alert(`Error fetching car-driver data: ${error}`);
      getDriverDetails(id);
    }
  };

  useEffect(() => {
    getDrivers();
    getAllCars();
    getCarDriverData(Id);
  }, [Id]);

  const handleCarChange = (value: number) => {
    // alert(`selectted id: ${value}`);
    const selectedVehicle =
      cars.find((car) => Number(car.id) === value) || null;

    setSelectedCar(selectedVehicle);
    setCarDriverFormData((prevData) => ({
      ...prevData,
      car_details_id: value ?? 0,
    }));
    // alert(`selected car: ${JSON.stringify(selectedCar)}`);
  };
  const handleDriverChange = (value: number) => {
    const selected = drivers.find((driver) => driver.user_id === value) || null;

    setSelectedDriver(selected);
    setCarDriverFormData((prevData) => ({
      ...prevData,
      driver_id: selected?.user_id ?? 0,
    }));
    alert(`selected driver: ${JSON.stringify(selected)}`);
  };

  // Build users options ensuring selected driver is always included
  const usersOptions = () => {
    const baseOptions = drivers.map((driver) => ({
      label: driver?.user?.user_name,
      value: driver?.user_id,
    }));

    // If there's a selected driver not in the list, add it
    if (
      selectedDriver &&
      !drivers.find((d) => d.user_id === selectedDriver.user_id)
    ) {
      return [
        ...baseOptions,
        {
          label: selectedDriver?.user?.user_name,
          value: selectedDriver?.user_id,
        },
      ];
    }
    return baseOptions;
  };

  // Build cars options ensuring selected car is always included
  const carsOptions = cars.map((car) => ({
    label: car?.registration_number ?? "Unknown",
    value: car?.id,
  }));

  const handleSubmit = async () => {
    const data: CarDriverFormData = {
      car_details_id: selectedCar?.id ?? 0,
      driver_id: selectedDriver?.user_id ?? 0,
    };

    if (cars.length === 1) {
      data.car_details_id = cars[0].id ?? 0;
    }

    if (!carDriverFormData.car_details_id) {
      alert("Please select a car.");
      return;
    }

    if (!data.driver_id) {
      const fallbackDriverId = drivers[0]?.user_id ?? 0;
      if (!fallbackDriverId) {
        alert("No drivers available to assign.");
        return;
      }
      data.driver_id = fallbackDriverId;
    }

    const updatedData = {
      ...data,
      car_details_id: data.car_details_id,
      driver_id: data.driver_id,
    };

    alert(`request body: ${JSON.stringify(updatedData)}`);
    try {
      const response = await api.post("/car_driver/", updatedData);
      setCarDriverFormData(response.data);

      const thisDriver = drivers.find(
        (driver) => driver.user_id === updatedData.driver_id,
      );

      alert(`assigned ${thisDriver?.user?.user_name ?? "driver"}`);

      router.push(`/(tabs)/(drivers)/drivers`);
    } catch (error) {
      alert(`Error submitting form: ${error}`);
    }
  };

  const { subContainer, fieldContainer, fieldText, textInput, formButton } =
    styles;

  return (
    <View style={subContainer}>
      <View style={fieldContainer}>
        <Text style={fieldText}>
          {selectedDriver ? "Selected Driver" : "Select a Driver"}
        </Text>

        <DropDownList
          title="drivers"
          selectedValue={selectedDriver?.user_id}
          items={usersOptions()}
          onSelectItem={(value) => handleDriverChange(value)}
          style={[textInput, { width: "100%", minHeight: 30, zIndex: 10 }]}
        />
      </View>
      <View style={fieldContainer}>
        <Text style={fieldText}>Select a Car</Text>
        <DropDownList
          title="cars"
          selectedValue={selectedCar?.id}
          items={carsOptions}
          onSelectItem={(value) => handleCarChange(Number(value))}
          style={[textInput, { width: "100%", minHeight: 30, zIndex: 10 }]}
        />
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
    width: "100%",
    maxWidth: 600,
    marginTop: 15,
    marginBottom: 25,
    paddingVertical: 10,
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
    fontSize: 15,
    fontStyle: "normal",
    fontWeight: 400,
    width: "100%",
    height: 20,
  },

  textInput: {
    width: "100%",
    height: 36,
    color: "#3d474eff",
    fontSize: 13,
    backgroundColor: "#f8f9fa",
    borderColor: "#d3dbe0",
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 8,
  },

  formButton: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    color: "white",
    paddingVertical: 5,
    paddingHorizontal: 40,
    backgroundColor: "#4b5961",
    borderRadius: 8,
    marginTop: 5,
    marginBottom: 15,
  },
});
export default CarDriverform;
