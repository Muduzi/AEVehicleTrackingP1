import DropDownList from "@/src/components/dropDownList";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import FocusedTextInput from "./FocusedTextInput";
import api from "./api";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
const screenHeight = dimensions.height;

type SelectedServiceType = {
  recent?: string;
  scheduled?: string;
  due?: string;
};

type SelectedProjectType = {
  recent?: string;
  scheduled?: string;
  due?: string;
};

type ServiceType = {
  id: number;
  name?: string;
  category?: string;
  priority?: string;
  mileage_interval?: number;
  description?: string;
  created_at?: string;
};

type Provider = {
  provider_type: string;
  name: string;
  email: string;
  contact1: string;
  contact2: string;
  notes: string;
  id?: number;
  created_at?: number;
};

type Car = {
  brand_name: string;
  model_name: string;
  model_code: string;
  year_of_make: string;
  chassis_number: string;
  engine_version: string;
  engine_number: string;
  engine_size: number;
  transmission: string;
  drive_system: string;
  fuel_type: string;
  seats: number;
  color: string;
  weight_unit: string;
  carrying_capacity: number;
  towing_capacity: number;
  id: number;
  created_at: number;
};

type Permission = {
  permission: string;
  id: 0;
  created_at?: string;
};

type PermissionGroup = {
  group?: string;
  permissions?: Permission[];
  id?: number;
  created_at?: string;
};

type User = {
  user_name?: string;
  email?: string;
  is_active: true;
  id: 0;
  permission_group: PermissionGroup;
  created_at?: string;
};

type Mechanic = {
  user_id?: number;
  hire_date?: string;
  specialty?: string;
  certification?: string;
  notes?: string;
  user?: User;
  created_at?: string;
};

type Project = {
  name?: string;
  description?: string;
  leader_id?: 0;
  status: true;
  start?: string;
  end?: string;
  leader?: User;
  id?: 0;
  created_at?: string;
  updated_at?: string;
};

type Driver = {
  user_id: number;
  phone1: string;
  phone2: string;
  user: User;
  created_at: string;
};

type CarDriver = {
  car_details_id?: number;
  driver_id?: number;
  driver: Driver;
  mileage_unit?: string;
  mileage_first_used?: number;
  mileage_last_used?: number;
  cars_driven?: number;
  service_count?: number;
  service_cost?: number;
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
  car?: Car;
  project?: Project;
  driver?: CarDriver;
  issues_count?: number;
  mileage_since_last_service?: number;
  cof_duration?: number;
  cof_days_remaining?: number;
  insurance_duration?: number;
  insurance_days_remaining?: number;
  id?: number;
  created_at?: string;
};

type ServiceResponse = {
  provider_id: number;
  mechanic_ids: number[];
  service_type_id: number;
  car_details_id: number;
  total_cost: number;
  start_date?: string;
  finish_date?: string;
  service_type: ServiceType[];
  mileage_unit?: string;
  mileage_on_delivery: number;
  provider: Provider;
  mechanic: Mechanic[];
  car_details: CarDetails;
  id?: number;
  created_at?: string;
};

type DueService = {
  id?: number;
  registration_number?: string;
  project_name?: string;
  current_mileage?: number;
  last_service_mileage?: number;
  mileage_after_last_service?: number;
  next_service_mileage?: number;
  service_type_id?: number;
  service_type_name?: string;
  priority?: string;
  mileage_interval?: number;
};

type ServiceSchedule = {
  car_details_id?: number;
  mileage?: number;
  service_type_ids: number[];
  date?: string;
  location?: string;
  car_details: CarDetails;
  status: true;
  service_type: ServiceType[];
  unresolved_issues?: number;
  most_recent_service_mileage?: number;
  id?: number;
  created_at?: string;
};

type ServiceStats = {
  closed_services: [
    {
      car_details_id: 0;
      mileage: 0;
      service_type_ids: [0];
      date: "2026-10-01T15:30:00.858Z";
      location: "string";
      car_details: {
        year_of_purchase: "2026-10-01T15:30:00.858Z";
        registration_date: "2026-10-01T15:30:00.858Z";
        registration_number: "string";
        document_control_number: "string";
        car_type: "string";
        car_category: "string";
        mileage_unit: "string";
        purchase_mileage: 0;
        current_mileage: 0;
        status: true;
        service_interval: 0;
        project_id: 0;
        car: {
          brand_name: "string";
          model_name: "string";
          model_code: "string";
          year_of_make: "2026-10-01T15:30:00.858Z";
          chassis_number: "string";
          engine_version: "string";
          engine_number: "string";
          engine_size: 0;
          transmission: "string";
          drive_system: "string";
          fuel_type: "string";
          seats: 0;
          color: "string";
          weight_unit: "string";
          carrying_capacity: 0;
          towing_capacity: 0;
          id: 0;
          created_at: "2026-10-01T15:30:00.858Z";
        };
        project: {
          name: "string";
          description: "string";
          leader_id: 0;
          status: true;
          start: "2026-10-01T15:30:00.858Z";
          end: "2026-10-01T15:30:00.858Z";
          leader: {
            user_name: "string";
            email: "user@example.com";
            is_active: true;
            id: 0;
            created_at: "2026-10-01T15:30:00.858Z";
          };
          id: 0;
          created_at: "2026-10-01T15:30:00.858Z";
          updated_at: "2026-10-01T15:30:00.858Z";
        };
        driver: {
          car_details_id: 0;
          driver_id: 0;
          driver: {
            user_id: 0;
            phone1: "string";
            phone2: "string";
            user: {
              user_name: "string";
              email: "user@example.com";
              is_active: true;
              id: 0;
              created_at: "2026-10-01T15:30:00.858Z";
            };
            created_at: "2026-10-01T15:30:00.858Z";
          };
          mileage_unit: "string";
          mileage_first_used: 0;
          mileage_last_used: 0;
          cars_driven: 0;
          service_count: 0;
          service_cost: 0;
          id: 0;
          created_at: "2026-10-01T15:30:00.858Z";
        };
        issues_count: 0;
        mileage_since_last_service: 0;
        cof_duration: 0;
        cof_days_remaining: 0;
        insurance_duration: 0;
        insurance_days_remaining: 0;
        id: 0;
        created_at: "2026-10-01T15:30:00.859Z";
      };
      status: true;
      breakdown: {
        service_schedule_id: 0;
        status: true;
        breakdown_from: "2026-10-01T15:30:00.859Z";
        breakdown_to: "2026-10-01T15:30:00.859Z";
        car_details: {
          year_of_purchase: "2026-10-01T15:30:00.859Z";
          registration_date: "2026-10-01T15:30:00.859Z";
          registration_number: "string";
          document_control_number: "string";
          car_type: "string";
          car_category: "string";
          mileage_unit: "string";
          purchase_mileage: 0;
          current_mileage: 0;
          status: true;
          service_interval: 0;
          project_id: 0;
          car: {
            brand_name: "string";
            model_name: "string";
            model_code: "string";
            year_of_make: "2026-10-01T15:30:00.859Z";
            chassis_number: "string";
            engine_version: "string";
            engine_number: "string";
            engine_size: 0;
            transmission: "string";
            drive_system: "string";
            fuel_type: "string";
            seats: 0;
            color: "string";
            weight_unit: "string";
            carrying_capacity: 0;
            towing_capacity: 0;
            id: 0;
            created_at: "2026-10-01T15:30:00.859Z";
          };
          id: 0;
          created_at: "2026-10-01T15:30:00.859Z";
        };
        issues: [
          {
            car_details_id: 0;
            breakdown_id: 0;
            service_id: 0;
            issue: "string";
            description: "string";
            diagnosis: "string";
            solution: "string";
            score: 0;
            id: 0;
            created_at: "2026-10-01T15:30:00.863Z";
          },
        ];
        id: 0;
        created_at: "2026-10-01T15:30:00.863Z";
      };
      service_type: [];
      unresolved_issues: 0;
      most_recent_service_mileage: 0;
      id: 0;
      created_at: "2026-10-01T15:30:00.863Z";
    },
  ];
  close_to_service: [
    {
      year_of_purchase: "2026-10-01T15:30:00.863Z";
      registration_date: "2026-10-01T15:30:00.863Z";
      registration_number: "string";
      document_control_number: "string";
      car_type: "string";
      car_category: "string";
      mileage_unit: "string";
      purchase_mileage: 0;
      current_mileage: 0;
      status: true;
      service_interval: 0;
      project_id: 0;
      car: {
        brand_name: "string";
        model_name: "string";
        model_code: "string";
        year_of_make: "2026-10-01T15:30:00.863Z";
        chassis_number: "string";
        engine_version: "string";
        engine_number: "string";
        engine_size: 0;
        transmission: "string";
        drive_system: "string";
        fuel_type: "string";
        seats: 0;
        color: "string";
        weight_unit: "string";
        carrying_capacity: 0;
        towing_capacity: 0;
        id: 0;
        created_at: "2026-10-01T15:30:00.864Z";
      };
      project: {
        name: "string";
        description: "string";
        leader_id: 0;
        status: true;
        start: "2026-10-01T15:30:00.864Z";
        end: "2026-10-01T15:30:00.864Z";
        leader: {
          user_name: "string";
          email: "user@example.com";
          is_active: true;
          id: 0;
          created_at: "2026-10-01T15:30:00.864Z";
        };
        id: 0;
        created_at: "2026-10-01T15:30:00.864Z";
        updated_at: "2026-10-01T15:30:00.864Z";
      };
      driver: {
        car_details_id: 0;
        driver_id: 0;
        driver: {
          user_id: 0;
          phone1: "string";
          phone2: "string";
          user: {
            user_name: "string";
            email: "user@example.com";
            is_active: true;
            id: 0;
            created_at: "2026-10-01T15:30:00.864Z";
          };
          created_at: "2026-10-01T15:30:00.864Z";
        };
        created_at: "2026-10-01T15:30:00.864Z";
      };
      id: 0;
      created_at: "2026-10-01T15:30:00.864Z";
      mileage_after_service: 0;
      last_service_mileage: 0;
    },
  ];
  scheduled_services: [
    {
      car_details_id: 0;
      mileage: 0;
      service_type_ids: [0];
      date: "2026-10-01T15:30:00.864Z";
      location: "string";
      car_details: {
        year_of_purchase: "2026-10-01T15:30:00.864Z";
        registration_date: "2026-10-01T15:30:00.864Z";
        registration_number: "string";
        document_control_number: "string";
        car_type: "string";
        car_category: "string";
        mileage_unit: "string";
        purchase_mileage: 0;
        current_mileage: 0;
        status: true;
        service_interval: 0;
        project_id: 0;
        car: {
          brand_name: "string";
          model_name: "string";
          model_code: "string";
          year_of_make: "2026-10-01T15:30:00.864Z";
          chassis_number: "string";
          engine_version: "string";
          engine_number: "string";
          engine_size: 0;
          transmission: "string";
          drive_system: "string";
          fuel_type: "string";
          seats: 0;
          color: "string";
          weight_unit: "string";
          carrying_capacity: 0;
          towing_capacity: 0;
          id: 0;
          created_at: "2026-10-01T15:30:00.864Z";
        };
        project: {
          name: "string";
          description: "string";
          leader_id: 0;
          status: true;
          start: "2026-10-01T15:30:00.864Z";
          end: "2026-10-01T15:30:00.864Z";
          leader: {
            user_name: "string";
            email: "user@example.com";
            is_active: true;
            id: 0;
            created_at: "2026-10-01T15:30:00.864Z";
          };
          id: 0;
          created_at: "2026-10-01T15:30:00.865Z";
          updated_at: "2026-10-01T15:30:00.865Z";
        };
        driver: {
          car_details_id: 0;
          driver_id: 0;
          driver: {
            user_id: 0;
            phone1: "string";
            phone2: "string";
            user: {
              user_name: "string";
              email: "user@example.com";
              is_active: true;
              id: 0;
              created_at: "2026-10-01T15:30:00.865Z";
            };
            created_at: "2026-10-01T15:30:00.865Z";
          };
          mileage_unit: "string";
          mileage_first_used: 0;
          mileage_last_used: 0;
          cars_driven: 0;
          service_count: 0;
          service_cost: 0;
          id: 0;
          created_at: "2026-10-01T15:30:00.865Z";
        };
        issues_count: 0;
        mileage_since_last_service: 0;
        cof_duration: 0;
        cof_days_remaining: 0;
        insurance_duration: 0;
        insurance_days_remaining: 0;
        id: 0;
        created_at: "2026-10-01T15:30:00.865Z";
      };
      status: true;
      breakdown: {
        service_schedule_id: 0;
        status: true;
        breakdown_from: "2026-10-01T15:30:00.865Z";
        breakdown_to: "2026-10-01T15:30:00.865Z";
        car_details: {
          year_of_purchase: "2026-10-01T15:30:00.865Z";
          registration_date: "2026-10-01T15:30:00.865Z";
          registration_number: "string";
          document_control_number: "string";
          car_type: "string";
          car_category: "string";
          mileage_unit: "string";
          purchase_mileage: 0;
          current_mileage: 0;
          status: true;
          service_interval: 0;
          project_id: 0;
          car: {
            brand_name: "string";
            model_name: "string";
            model_code: "string";
            year_of_make: "2026-10-01T15:30:00.866Z";
            chassis_number: "string";
            engine_version: "string";
            engine_number: "string";
            engine_size: 0;
            transmission: "string";
            drive_system: "string";
            fuel_type: "string";
            seats: 0;
            color: "string";
            weight_unit: "string";
            carrying_capacity: 0;
            towing_capacity: 0;
            id: 0;
            created_at: "2026-10-01T15:30:00.866Z";
          };
          id: 0;
          created_at: "2026-10-01T15:30:00.866Z";
        };
        issues: [
          {
            car_details_id: 0;
            breakdown_id: 0;
            service_id: 0;
            issue: "string";
            description: "string";
            diagnosis: "string";
            solution: "string";
            score: 0;
            id: 0;
            created_at: "2026-10-01T15:30:00.866Z";
          },
        ];
        id: 0;
        created_at: "2026-10-01T15:30:00.866Z";
      };
      service_type: [];
      unresolved_issues: 0;
      most_recent_service_mileage: 0;
      id: 0;
      created_at: "2026-10-01T15:30:00.866Z";
    },
  ];
  pending_services: [
    {
      year_of_purchase: "2026-10-01T15:30:00.866Z";
      registration_date: "2026-10-01T15:30:00.866Z";
      registration_number: "string";
      document_control_number: "string";
      car_type: "string";
      car_category: "string";
      mileage_unit: "string";
      purchase_mileage: 0;
      current_mileage: 0;
      status: true;
      service_interval: 0;
      project_id: 0;
      car: {
        brand_name: "string";
        model_name: "string";
        model_code: "string";
        year_of_make: "2026-10-01T15:30:00.867Z";
        chassis_number: "string";
        engine_version: "string";
        engine_number: "string";
        engine_size: 0;
        transmission: "string";
        drive_system: "string";
        fuel_type: "string";
        seats: 0;
        color: "string";
        weight_unit: "string";
        carrying_capacity: 0;
        towing_capacity: 0;
        id: 0;
        created_at: "2026-10-01T15:30:00.867Z";
      };
      project: {
        name: "string";
        description: "string";
        leader_id: 0;
        status: true;
        start: "2026-10-01T15:30:00.869Z";
        end: "2026-10-01T15:30:00.869Z";
        leader: {
          user_name: "string";
          email: "user@example.com";
          is_active: true;
          id: 0;
          created_at: "2026-10-01T15:30:00.869Z";
        };
        id: 0;
        created_at: "2026-10-01T15:30:00.869Z";
        updated_at: "2026-10-01T15:30:00.869Z";
      };
      driver: {
        car_details_id: 0;
        driver_id: 0;
        driver: {
          user_id: 0;
          phone1: "string";
          phone2: "string";
          user: {
            user_name: "string";
            email: "user@example.com";
            is_active: true;
            id: 0;
            created_at: "2026-10-01T15:30:00.869Z";
          };
          created_at: "2026-10-01T15:30:00.869Z";
        };
        created_at: "2026-10-01T15:30:00.869Z";
      };
      id: 0;
      created_at: "2026-10-01T15:30:00.869Z";
      mileage_after_service: 0;
      last_service_mileage: 0;
    },
  ];
};

type CostPerProject = {
  name?: string;
  total_service_cost?: number;
  total_service_count?: number;
  id?: number;
};

const ServicesScreen = () => {
  const [selectedServiceType, setSelectedServiceType] =
    useState<SelectedServiceType>({
      recent: "All",
      scheduled: "All",
      due: "All",
    });
  const [selectedProject, setSelectedProject] = useState<SelectedProjectType>({
    recent: "All",
    scheduled: "All",
    due: "All",
  });
  const [searchTerms, setSearchTerms] = useState({
    recent: "",
    due: "",
    scheduled: "",
  });
  const [completedServices, setCompletedServices] = useState<ServiceResponse[]>(
    [],
  );
  const [dueServices, setDueServices] = useState<DueService[]>([]);
  const [serviceSchedule, setServiceSchedule] = useState<ServiceSchedule[]>([]);
  const [serviceStats, setServiceStats] = useState<ServiceStats | null>(null);
  const [serviceCostPerProject, setServiceCostPerProject] = useState<
    CostPerProject[]
  >([]);
  const router = useRouter();

  const get_service_cost_per_project = async () => {
    try {
      const response = await api.get("/service/service_cost_per_project");
      setServiceCostPerProject(
        Array.isArray(response.data) ? response.data : [],
      );
    } catch (error) {
      alert(`failed to fetch service cost per project ${error}`);
    }
  };
  const get_service_stats = async () => {
    try {
      const response = await api.get("/service/service_stats");
      setServiceStats(response.data);
    } catch (error) {
      alert(`failed to fetch service stats ${error}`);
    }
  };
  const getCompletedServices = async () => {
    try {
      const response = await api.get("/service/all_services_this_year");
      setCompletedServices(response.data);
    } catch (error) {
      alert(`failed to fetch completed services ${error}`);
    }
  };

  const getDueServices = async () => {
    try {
      const response = await api.get("/service/due_for_service/");
      setDueServices(response.data);
    } catch (error) {
      alert(`failed to fetch due services ${error}`);
    }
  };

  const getServiceSchedule = async () => {
    try {
      const response = await api.get("service_schedule/all_schedules");
      setServiceSchedule(response.data);
    } catch (error) {
      alert(`failed to fetch service schedule ${error}`);
    }
  };

  useEffect(() => {
    getCompletedServices();
    getDueServices();
    getServiceSchedule();
    get_service_stats();
    get_service_cost_per_project();
  }, []);

  const normalizeFilterValue = (value?: string) =>
    value?.trim().toLocaleLowerCase() ?? "";

  const getDueProjectName = (item: DueService) => {
    if (item.project_name) return item.project_name;

    const lookup = normalizeFilterValue(item.registration_number);
    const completedMatch = completedServices.find(
      (service) =>
        normalizeFilterValue(service.car_details?.registration_number) ===
        lookup,
    );
    const scheduledMatch = serviceSchedule.find(
      (schedule) =>
        normalizeFilterValue(schedule.car_details?.registration_number) ===
        lookup,
    );

    return (
      completedMatch?.car_details?.project?.name ??
      scheduledMatch?.car_details?.project?.name ??
      "N/A"
    );
  };

  const createOptions = (values: (string | undefined)[]) => {
    const names = Array.from(
      new Set(values.map((value) => value?.trim()).filter(Boolean)),
    ).sort((a, b) => a!.localeCompare(b!));

    return [
      { label: "All", value: "All" },
      ...names.map((name) => ({ label: name!, value: name! })),
    ];
  };

  const completedServiceTypeOptions = createOptions(
    completedServices.flatMap((item) =>
      (item.service_type ?? []).map((serviceType) => serviceType.name),
    ),
  );
  const dueServiceTypeOptions = createOptions(
    dueServices.map((item) => item.service_type_name),
  );
  const scheduledServiceTypeOptions = createOptions(
    serviceSchedule.flatMap((item) =>
      (item.service_type ?? []).map((serviceType) => serviceType.name),
    ),
  );

  const completedProjectOptions = createOptions(
    completedServices.map((item) => item.car_details?.project?.name),
  );
  const dueProjectOptions = createOptions(
    dueServices.map((item) => getDueProjectName(item)),
  );
  const scheduledProjectOptions = createOptions(
    serviceSchedule.map((item) => item.car_details?.project?.name),
  );

  const handleChangeSelectProject = (tableName: string, value: string) => {
    setSelectedProject((prev) => ({ ...prev, [tableName]: value }));
  };

  const handleChangeServiceType = (tableName: string, value: string) => {
    setSelectedServiceType((prev) => ({ ...prev, [tableName]: value }));
  };

  const filterCompletedServices = () => {
    const selectedType = normalizeFilterValue(selectedServiceType.recent);
    const selectedProjectName = normalizeFilterValue(selectedProject.recent);
    const query = normalizeFilterValue(searchTerms.recent);

    let rows = completedServices.filter((item) => {
      const matchesType =
        !selectedType ||
        selectedType === "all" ||
        (item.service_type ?? []).some(
          (type) => normalizeFilterValue(type.name) === selectedType,
        );

      const matchesProject =
        !selectedProjectName ||
        selectedProjectName === "all" ||
        normalizeFilterValue(item.car_details?.project?.name) ===
          selectedProjectName;

      return matchesType && matchesProject;
    });

    if (!query) return rows;

    const projectMatch = rows.filter((item) =>
      normalizeFilterValue(item.car_details?.project?.name).includes(query),
    );
    if (projectMatch.length > 0) return projectMatch;

    return rows.filter((item) =>
      normalizeFilterValue(item.car_details?.registration_number).includes(
        query,
      ),
    );
  };

  const filterDueServices = () => {
    const selectedType = normalizeFilterValue(selectedServiceType.due);
    const selectedProjectName = normalizeFilterValue(selectedProject.due);
    const query = normalizeFilterValue(searchTerms.due);

    let rows = dueServices.filter((item) => {
      const matchesType =
        !selectedType ||
        selectedType === "all" ||
        normalizeFilterValue(item.service_type_name) === selectedType;

      const matchesProject =
        !selectedProjectName ||
        selectedProjectName === "all" ||
        normalizeFilterValue(getDueProjectName(item)) === selectedProjectName;

      return matchesType && matchesProject;
    });

    if (!query) return rows;

    const projectMatch = rows.filter((item) =>
      normalizeFilterValue(getDueProjectName(item)).includes(query),
    );
    if (projectMatch.length > 0) return projectMatch;

    return rows.filter((item) =>
      normalizeFilterValue(item.registration_number).includes(query),
    );
  };

  const filterScheduledServices = () => {
    const selectedType = normalizeFilterValue(selectedServiceType.scheduled);
    const selectedProjectName = normalizeFilterValue(selectedProject.scheduled);
    const query = normalizeFilterValue(searchTerms.scheduled);

    let rows = serviceSchedule.filter((item) => {
      const matchesType =
        !selectedType ||
        selectedType === "all" ||
        (item.service_type ?? []).some(
          (type) => normalizeFilterValue(type.name) === selectedType,
        );

      const matchesProject =
        !selectedProjectName ||
        selectedProjectName === "all" ||
        normalizeFilterValue(item.car_details?.project?.name) ===
          selectedProjectName;

      return matchesType && matchesProject;
    });

    if (!query) return rows;

    const projectMatch = rows.filter((item) =>
      normalizeFilterValue(item.car_details?.project?.name).includes(query),
    );
    if (projectMatch.length > 0) return projectMatch;

    return rows.filter((item) =>
      normalizeFilterValue(item.car_details?.registration_number).includes(
        query,
      ),
    );
  };

  const filteredCompletedServices = filterCompletedServices();
  const filteredDueServices = filterDueServices();
  const filteredScheduledServices = filterScheduledServices();

  const duePriorityValues = dueServices.map((service) => service.priority);
  const scheduledPriorityValues = serviceSchedule.flatMap(
    (schedule) =>
      schedule.service_type?.map((serviceType) => serviceType.priority) ?? [],
  );
  const completedPriorityValues = completedServices.flatMap(
    (service) =>
      service.service_type?.map((serviceType) => serviceType.priority) ?? [],
  );
  const countPriority = (values: (string | undefined)[], priority: string) =>
    values.filter((value) => value?.toLowerCase() === priority.toLowerCase())
      .length;
  const totalServiceCost = serviceCostPerProject.reduce(
    (total, project) => total + (Number(project.total_service_cost) || 0),
    0,
  );

  const priorityStyle = (priority: string) => {
    const value = (priority || "").toLowerCase();
    if (value === "p1") return { background: "#FFB703", text: "#fff" };
    if (value === "p2") return { background: "#F59E0B", text: "#fff" };
    if (value === "p3") return { background: "#DC2626", text: "#fff" };
    return { background: "#E2E8F0", text: "#334155" };
  };

  const gotoService = (serviceId: number) => {
    router.push({
      pathname: "/(tabs)/(services)/service/[id]",
      params: { id: serviceId },
    });
  };

  const renderCompletedService = (item: ServiceResponse) => {
    const firstType = item.service_type?.[0];
    const typeText =
      item.service_type?.length > 1
        ? `${firstType?.name ?? "Service"} +${item.service_type.length - 1}`
        : (firstType?.name ?? "Service");

    const mechanicText =
      item.mechanic?.length > 1
        ? `${item.mechanic[0]?.user?.user_name ?? "Mechanic"} +${item.mechanic.length - 1}`
        : (item.mechanic?.[0]?.user?.user_name ?? "Mechanic");

    const style = priorityStyle(firstType?.priority || "");

    return (
      <Pressable
        style={styles.itemRow}
        onPress={() => gotoService(Number(item?.id))}
      >
        <View style={[styles.itemCell, { flex: 0.6 }]}>
          <Text style={styles.itemCellText}>
            {item?.car_details?.registration_number}
          </Text>
        </View>

        <View style={[styles.itemCell, { flex: 0.7 }]}>
          <Text style={styles.itemCellText}>
            {item?.car_details?.project?.name}
          </Text>
        </View>

        <View style={[styles.itemCell, { flex: 1 }]}>
          <Text style={styles.itemCellText}>{typeText}</Text>
        </View>

        <View
          style={[
            styles.itemCell,
            {
              flex: 0.4,
              backgroundColor: style.background,
              borderRadius: 8,
              paddingHorizontal: 4,
              paddingVertical: 2,
            },
          ]}
        >
          <Text
            style={[
              styles.itemCellText,
              { color: style.text, textAlign: "center", fontWeight: "600" },
            ]}
          >
            {firstType?.priority ?? "N/A"}
          </Text>
        </View>

        <View style={[styles.itemCell, { flex: 0.6 }]}>
          <Text style={styles.itemCellText}>{item?.mileage_on_delivery}</Text>
        </View>

        <View style={[styles.itemCell, { flex: 0.8 }]}>
          <Text style={styles.itemCellText}>{mechanicText}</Text>
        </View>

        <View style={[styles.itemCell, { flex: 0.6 }]}>
          <Text style={styles.itemCellText}>{item?.total_cost}</Text>
        </View>
      </Pressable>
    );
  };

  const renderDueForService = (item: DueService) => {
    const style = priorityStyle(item?.priority || "");
    return (
      <View style={styles.itemRow}>
        <View style={[styles.itemCell, { flex: 0.5 }]}>
          <Text style={styles.itemCellText}>{item?.registration_number}</Text>
        </View>

        <View style={[styles.itemCell, { flex: 0.7 }]}>
          <Text style={styles.itemCellText}>
            {getDueProjectName(item) ?? "N/A"}
          </Text>
        </View>

        <View style={[styles.itemCell, { flex: 1 }]}>
          <Text style={styles.itemCellText}>{item?.service_type_name}</Text>
        </View>

        <View
          style={[
            styles.itemCell,
            {
              flex: 0.4,
              backgroundColor: style.background,
              borderRadius: 8,
              paddingHorizontal: 4,
              paddingVertical: 2,
            },
          ]}
        >
          <Text
            style={[
              styles.itemCellText,
              { color: style.text, textAlign: "center", fontWeight: "600" },
            ]}
          >
            {item?.priority ?? "N/A"}
          </Text>
        </View>

        <View style={[styles.itemCell, { flex: 0.7 }]}>
          <Text style={styles.itemCellText}>{item?.current_mileage}</Text>
        </View>

        <View style={[styles.itemCell, { flex: 0.7 }]}>
          <Text style={styles.itemCellText}>
            {item?.mileage_after_last_service}
          </Text>
        </View>
      </View>
    );
  };

  const renderScheduledServices = (item: ServiceSchedule) => {
    const firstType = item.service_type?.[0];
    const typeText =
      item.service_type?.length > 1
        ? `${firstType?.name ?? "Service"} +${item.service_type.length - 1}`
        : (firstType?.name ?? "Service");

    const style = priorityStyle(firstType?.priority || "");

    return (
      <View style={styles.itemRow}>
        <View style={[styles.itemCell, { flex: 0.5 }]}>
          <Text style={styles.itemCellText}>
            {item?.car_details?.registration_number}
          </Text>
        </View>

        <View style={[styles.itemCell, { flex: 0.7 }]}>
          <Text style={styles.itemCellText}>
            {item?.car_details?.project?.name}
          </Text>
        </View>

        <View style={[styles.itemCell, { flex: 1 }]}>
          <Text style={styles.itemCellText}>{typeText}</Text>
        </View>

        <View
          style={[
            styles.itemCell,
            {
              flex: 0.4,
              backgroundColor: style.background,
              borderRadius: 8,
              paddingHorizontal: 4,
              paddingVertical: 2,
            },
          ]}
        >
          <Text
            style={[
              styles.itemCellText,
              { color: style.text, textAlign: "center", fontWeight: "600" },
            ]}
          >
            {firstType?.priority ?? "N/A"}
          </Text>
        </View>

        <View style={[styles.itemCell, { flex: 0.7 }]}>
          <Text style={styles.itemCellText}>
            {item?.car_details?.current_mileage}
          </Text>
        </View>

        <View style={[styles.itemCell, { flex: 0.7 }]}>
          <Text style={styles.itemCellText}>{item?.mileage}</Text>
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.subContainer}
      contentContainerStyle={styles.subContainerContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.dashboardAndCompletedTable}>
        <View style={styles.dashboard}>
          <View
            style={[
              styles.dashboardItem,
              { backgroundColor: "#F8FAFC", borderWidth: 0 },
            ]}
          >
            <View style={styles.itemSectionA}>
              <View style={styles.itemSectionTitle}>
                <Text style={styles.itemSectionTitleText}>Due</Text>
              </View>
              <View style={styles.itemSectionContent}>
                <Text style={styles.itemSectionContentText}>
                  {serviceStats?.close_to_service?.length ?? dueServices.length}
                </Text>
              </View>
              <View style={styles.itemSectionFooter}>
                <Text style={styles.itemSectionFooterText}>Total Count</Text>
              </View>
            </View>

            <View style={styles.itemSectionB}>
              <View style={styles.itemSectionBContent}>
                <Text style={[styles.itemSectionBContentText, styles.p1]}>
                  P1:
                </Text>
                <Text style={[styles.itemSectionBContentText, styles.p1]}>
                  {" "}
                  {countPriority(duePriorityValues, "p1")}
                </Text>
              </View>
              <View style={styles.itemSectionBContent}>
                <Text style={[styles.itemSectionBContentText, styles.p2]}>
                  P2:
                </Text>
                <Text style={[styles.itemSectionBContentText, styles.p2]}>
                  {" "}
                  {countPriority(duePriorityValues, "p2")}
                </Text>
              </View>
              <View style={styles.itemSectionBContent}>
                <Text style={[styles.itemSectionBContentText, styles.p3]}>
                  P3:
                </Text>
                <Text style={[styles.itemSectionBContentText, styles.p3]}>
                  {" "}
                  {countPriority(duePriorityValues, "p3")}
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.dashboardItem,
              { backgroundColor: "#F8FAFC", borderWidth: 0 },
            ]}
          >
            <View style={styles.itemSectionA}>
              <View style={styles.itemSectionTitle}>
                <Text style={styles.itemSectionTitleText}>Scheduled</Text>
              </View>
              <View style={styles.itemSectionContent}>
                <Text style={styles.itemSectionContentText}>
                  {serviceStats?.scheduled_services?.length ??
                    serviceSchedule.length}
                </Text>
              </View>
              <View style={styles.itemSectionFooter}>
                <Text style={styles.itemSectionFooterText}>Total Count</Text>
              </View>
            </View>

            <View style={styles.itemSectionB}>
              <View style={styles.itemSectionBContent}>
                <Text style={[styles.itemSectionBContentText, styles.p1]}>
                  P1:
                </Text>
                <Text style={[styles.itemSectionBContentText, styles.p1]}>
                  {" "}
                  {countPriority(scheduledPriorityValues, "p1")}
                </Text>
              </View>
              <View style={styles.itemSectionBContent}>
                <Text style={[styles.itemSectionBContentText, styles.p2]}>
                  P2:
                </Text>
                <Text style={[styles.itemSectionBContentText, styles.p2]}>
                  {" "}
                  {countPriority(scheduledPriorityValues, "p2")}
                </Text>
              </View>
              <View style={styles.itemSectionBContent}>
                <Text style={[styles.itemSectionBContentText, styles.p3]}>
                  P3:
                </Text>
                <Text style={[styles.itemSectionBContentText, styles.p3]}>
                  {" "}
                  {countPriority(scheduledPriorityValues, "p3")}
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.dashboardItem,
              { backgroundColor: "#F8FAFC", borderWidth: 0 },
            ]}
          >
            <View style={styles.itemSectionA}>
              <View style={styles.itemSectionTitle}>
                <Text style={styles.itemSectionTitleText}>Completed</Text>
              </View>
              <View style={styles.itemSectionContent}>
                <Text style={styles.itemSectionContentText}>
                  {serviceStats?.closed_services?.length ??
                    completedServices.length}
                </Text>
              </View>
              <View style={styles.itemSectionFooter}>
                <Text style={styles.itemSectionFooterText}>Total Count</Text>
              </View>
            </View>

            <View style={styles.itemSectionB}>
              <View style={styles.itemSectionBContent}>
                <Text style={[styles.itemSectionBContentText, styles.p1]}>
                  P1:
                </Text>
                <Text style={[styles.itemSectionBContentText, styles.p1]}>
                  {" "}
                  {countPriority(completedPriorityValues, "p1")}
                </Text>
              </View>
              <View style={styles.itemSectionBContent}>
                <Text style={[styles.itemSectionBContentText, styles.p2]}>
                  P2:
                </Text>
                <Text style={[styles.itemSectionBContentText, styles.p2]}>
                  {" "}
                  {countPriority(completedPriorityValues, "p2")}
                </Text>
              </View>
              <View style={styles.itemSectionBContent}>
                <Text style={[styles.itemSectionBContentText, styles.p3]}>
                  P3:
                </Text>
                <Text style={[styles.itemSectionBContentText, styles.p3]}>
                  {" "}
                  {countPriority(completedPriorityValues, "p3")}
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.dashboardItem,
              {
                backgroundColor: "#F8FAFC",
                flexDirection: "column",
                borderWidth: 0,
              },
            ]}
          >
            <View style={styles.itemSectionTitle}>
              <Text style={styles.itemSectionTitleText}>
                Total Service Cost
              </Text>
            </View>
            <View
              style={[
                styles.itemSectionContent,
                {
                  flex: 0.7,
                  backgroundColor: "#FFFFFF",
                  borderRadius: 10,
                  paddingLeft: 8,
                },
              ]}
            >
              <Text style={styles.itemSectionContentText}>
                MWK {totalServiceCost.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.completed}>
          <View style={styles.tableTitleAndControls}>
            <View style={styles.tableTitle}>
              <Text style={styles.tableTitleText}>Completed Services</Text>
            </View>

            <View style={styles.tableControls}>
              <View style={[styles.controlItem, { flex: 0.53 }]}>
                <DropDownList
                  title="Service Type"
                  items={completedServiceTypeOptions}
                  selectedValue={selectedServiceType.recent}
                  onSelectItem={(type) =>
                    handleChangeServiceType("recent", type)
                  }
                  style={styles.dropDown}
                />
              </View>

              <View style={styles.controlItem}>
                <DropDownList
                  title="Projects"
                  items={completedProjectOptions}
                  selectedValue={selectedProject.recent}
                  onSelectItem={(project) =>
                    handleChangeSelectProject("recent", project)
                  }
                  style={styles.dropDown}
                />
              </View>

              <View style={[styles.controlItem, { flex: 0.7 }]}>
                <FocusedTextInput
                  style={[styles.textInput, { width: "100%" }]}
                  value={searchTerms.recent}
                  onChangeText={(value) =>
                    setSearchTerms((prev) => ({ ...prev, recent: value }))
                  }
                  placeholder="Project or registration"
                />
                <Feather name="search" size={17} color="#2b3856" />
              </View>
            </View>
          </View>

          <View style={styles.table}>
            <View style={styles.headerRow}>
              <View style={[styles.headerCell, { flex: 0.6 }]}>
                <Text style={styles.headerCellText}>Reg No</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.7 }]}>
                <Text style={styles.headerCellText}>Project</Text>
              </View>
              <View style={[styles.headerCell, { flex: 1 }]}>
                <Text style={styles.headerCellText}>Type</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.4 }]}>
                <Text style={styles.headerCellText}>Priority</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.6 }]}>
                <Text style={styles.headerCellText}>Mileage</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.8 }]}>
                <Text style={styles.headerCellText}>Mechanic</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.6 }]}>
                <Text style={styles.headerCellText}>Cost</Text>
              </View>
            </View>

            <FlatList
              data={filteredCompletedServices}
              renderItem={({ item }) => renderCompletedService(item)}
              keyExtractor={(item, index) =>
                `${item?.id ?? "completed"}-${item?.car_details_id}-${index}`
              }
              style={styles.listStyle}
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </View>

      <View style={styles.dueAndScheduledTable}>
        <View style={styles.dueTable}>
          <View style={styles.tableTitleAndControls}>
            <View style={styles.tableTitle}>
              <Text style={styles.tableTitleText}>Services Due</Text>
            </View>

            <View style={styles.tableControls}>
              <View style={[styles.controlItem, { flex: 0.53 }]}>
                <DropDownList
                  title="Service Type"
                  items={dueServiceTypeOptions}
                  selectedValue={selectedServiceType.due}
                  onSelectItem={(type) => handleChangeServiceType("due", type)}
                  style={styles.dropDown}
                />
              </View>

              <View style={styles.controlItem}>
                <DropDownList
                  title="Projects"
                  items={dueProjectOptions}
                  selectedValue={selectedProject.due}
                  onSelectItem={(project) =>
                    handleChangeSelectProject("due", project)
                  }
                  style={styles.dropDown}
                />
              </View>

              <View style={[styles.controlItem, { flex: 0.7 }]}>
                <FocusedTextInput
                  style={[styles.textInput, { width: "100%" }]}
                  value={searchTerms.due}
                  onChangeText={(value) =>
                    setSearchTerms((prev) => ({ ...prev, due: value }))
                  }
                  placeholder="Project or registration"
                />
                <Feather name="search" size={17} color="#2b3856" />
              </View>
            </View>
          </View>

          <View style={styles.table}>
            <View style={styles.headerRow}>
              <View style={[styles.headerCell, { flex: 0.5 }]}>
                <Text style={styles.headerCellText}>Reg No</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.7 }]}>
                <Text style={styles.headerCellText}>Project</Text>
              </View>
              <View style={[styles.headerCell, { flex: 1 }]}>
                <Text style={styles.headerCellText}>Type</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.4 }]}>
                <Text style={styles.headerCellText}>Priority</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.7 }]}>
                <Text style={styles.headerCellText}>Current Mil</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.7 }]}>
                <Text style={styles.headerCellText}>Post-Service Mil</Text>
              </View>
            </View>

            <FlatList
              data={filteredDueServices}
              renderItem={({ item }) => renderDueForService(item)}
              keyExtractor={(item, index) =>
                `${item?.id ?? "due"}-${item?.registration_number}-${index}`
              }
              style={styles.listStyle}
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>

        <View style={styles.scheduled}>
          <View style={styles.tableTitleAndControls}>
            <View style={styles.tableTitle}>
              <Text style={styles.tableTitleText}>Scheduled Services</Text>
            </View>

            <View style={styles.tableControls}>
              <View style={[styles.controlItem, { flex: 0.53 }]}>
                <DropDownList
                  title="Service Type"
                  items={scheduledServiceTypeOptions}
                  selectedValue={selectedServiceType.scheduled}
                  onSelectItem={(type) =>
                    handleChangeServiceType("scheduled", type)
                  }
                  style={styles.dropDown}
                />
              </View>

              <View style={styles.controlItem}>
                <DropDownList
                  title="Projects"
                  items={scheduledProjectOptions}
                  selectedValue={selectedProject.scheduled}
                  onSelectItem={(project) =>
                    handleChangeSelectProject("scheduled", project)
                  }
                  style={styles.dropDown}
                />
              </View>

              <View style={[styles.controlItem, { flex: 0.7 }]}>
                <FocusedTextInput
                  style={[styles.textInput, { width: "100%" }]}
                  value={searchTerms.scheduled}
                  onChangeText={(value) =>
                    setSearchTerms((prev) => ({ ...prev, scheduled: value }))
                  }
                  placeholder="Project or registration"
                />
                <Feather name="search" size={17} color="#2b3856" />
              </View>
            </View>
          </View>

          <View style={styles.table}>
            <View style={styles.headerRow}>
              <View style={[styles.headerCell, { flex: 0.5 }]}>
                <Text style={styles.headerCellText}>Reg No</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.7 }]}>
                <Text style={styles.headerCellText}>Project</Text>
              </View>
              <View style={[styles.headerCell, { flex: 1 }]}>
                <Text style={styles.headerCellText}>Type</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.4 }]}>
                <Text style={styles.headerCellText}>Priority</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.7 }]}>
                <Text style={styles.headerCellText}>Current Mil</Text>
              </View>
              <View style={[styles.headerCell, { flex: 0.7 }]}>
                <Text style={styles.headerCellText}>Service Mil</Text>
              </View>
            </View>

            <FlatList
              data={filteredScheduledServices}
              renderItem={({ item }) => renderScheduledServices(item)}
              keyExtractor={(item, index) =>
                `${item?.id ?? "scheduled"}-${item?.car_details?.registration_number}-${index}`
              }
              style={styles.listStyle}
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    minHeight: "auto",
    // backgroundColor: "#F4F7FB",
  },

  subContainerContent: {
    width: screenWidth * 0.98,
    minHeight: screenHeight * 0.95,
    paddingBottom: 18,
    gap: 10,
    // backgroundColor: "#f4f7fb",
  },

  dashboardAndCompletedTable: {
    height: 520,
    // backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 10,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },

  dashboard: {
    flexDirection: "row",
    width: "100%",
    height: 120,
    gap: 10,
    marginBottom: 10,
  },

  dashboardItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 14,
    padding: 10,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  itemSectionA: {
    flex: 0.62,
    height: "100%",
    justifyContent: "space-between",
  },

  itemSectionTitle: {
    width: "100%",
    justifyContent: "center",
  },

  itemSectionTitleText: {
    color: "#2B3856",
    fontSize: 15,
    fontWeight: "600",
  },

  itemSectionContent: {
    width: "100%",
    justifyContent: "center",
  },

  itemSectionContentText: {
    color: "#1F2937",
    fontSize: 18,
    fontWeight: "700",
  },

  itemSectionFooter: {
    width: "100%",
    justifyContent: "center",
  },

  itemSectionFooterText: {
    color: "#64748B",
    fontSize: 11,
  },

  itemSectionB: {
    flex: 0.38,
    height: "100%",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 8,
  },

  itemSectionBContent: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },

  itemSectionBContentText: {
    fontSize: 11,
    fontWeight: "600",
  },

  p1: { color: "#DC2626" },
  p2: { color: "#F59E0B" },
  p3: { color: "#64748B" },

  completed: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    overflow: "hidden",
  },

  dueAndScheduledTable: {
    height: 600,
    gap: 10,
  },

  dueTable: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    borderRadius: 14,
    overflow: "hidden",
  },

  scheduled: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    borderRadius: 14,
    overflow: "hidden",
  },

  tableTitleAndControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
    paddingHorizontal: 8,
    backgroundColor: "#F8FAFC",
    borderBottomColor: "#E2E8F0",
    borderBottomWidth: 1,
  },

  tableTitle: {
    flex: 0.32,
    justifyContent: "center",
  },

  tableTitleText: {
    color: "#2B3856",
    fontSize: 15,
    fontWeight: "600",
  },

  tableControls: {
    flex: 0.68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  controlItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 32,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },

  textInput: {
    color: "#1F2937",
    fontSize: 12,
    backgroundColor: "transparent",
    borderWidth: 0,
    paddingLeft: 0,
  },

  dropDown: {
    width: "100%",
    borderWidth: 0,
    backgroundColor: "transparent",
    borderColor: "transparent",
    shadowOpacity: 0,
    elevation: 0,
  },

  table: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    minHeight: 34,
    paddingHorizontal: 4,
    backgroundColor: "#EEF2F7",
  },

  headerCell: {
    justifyContent: "center",
    paddingVertical: 4,
    marginLeft: 4,
  },

  headerCellText: {
    color: "#334155",
    fontSize: 12.5,
    fontWeight: "700",
  },

  listStyle: {
    width: "100%",
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
    paddingHorizontal: 4,
    paddingVertical: 2,
  },

  itemCell: {
    marginLeft: 4,
    justifyContent: "center",
  },

  itemCellText: {
    color: "#475569",
    fontSize: 12.3,
    lineHeight: 18,
  },
});

export default ServicesScreen;
