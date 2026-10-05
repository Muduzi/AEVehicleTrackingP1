import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
const screenHeight = dimensions.height;

type ServiceType = {
  id: number;
  name?: string;
  category?: string;
  priority?: string;
  mileage_interval?: number;
  previous_service_mileage?: number;
  description?: string;
  created_at?: string;
};

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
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
  leader_id?: number;
  status?: boolean;
  start?: string;
  end?: string;
  leader?: User;
  id?: number;
  created_at?: string;
  updated_at?: string;
};

type Driver = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  user?: User;
  created_at?: string;
};

type CarDriver = {
  car_details_id?: number;
  driver_id?: number;
  driver?: Driver;
  mileage_unit?: string;
  mileage_first_used?: number;
  mileage_last_used?: number;
  cars_driven?: number;
  service_count?: number;
  service_cost?: number;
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
  provider_id?: number;
  mechanic_ids?: number[];
  service_type_id?: number;
  car_details_id?: number;
  total_cost?: number;
  start_date?: string;
  finish_date?: string;
  service_type: ServiceType[];
  mileage_unit?: string;
  mileage_on_delivery?: number;
  provider?: {
    name?: string;
  };
  mechanic?: Mechanic[];
  car_details?: CarDetails;
  id?: number;
  created_at?: string;
};

type Issue = {
  id?: number;
  issue?: string;
  description?: string;
  diagnosis?: string;
  solution?: string;
  score?: number;
  created_at?: string;
  service?: { id?: number };
  service_type?: ServiceType;
  car_details?: CarDetails;
};

type Collection = {
  id?: number;
  name?: string;
  part_manufacturer?: { name?: string };
  initial_value?: number;
  initial_quantity?: number;
  created_at?: string;
};

type CollectionItem = {
  id?: number;
  serial_number?: string;
  created_at?: string;
  service?: number;
  spare_part_collection?: {
    id?: number;
    name?: string;
    initial_value?: number;
    initial_quantity?: number;
  };
};

type OtherCost = {
  id?: number;
  name?: string;
  description?: string;
  amount?: number;
  created_at?: string;
};

type CollectionForm = {
  serial_number: string;
  spare_part_collection_id: number;
  registration_number?: string;
};

type OtherCostForm = {
  name: string;
  description: string;
  amount: string;
};

const ServiceScreen = ({ Id }: { Id: number }) => {
  const router = useRouter();

  const [service, setService] = useState<ServiceResponse | null>(null);
  const [reportedIssues, setReportedIssues] = useState<Issue[]>([]);
  const [usedCollectionItems, setUsedCollectionItems] = useState<
    CollectionItem[]
  >([]);
  const [otherCosts, setOtherCosts] = useState<OtherCost[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showOtherCostModal, setShowOtherCostModal] = useState(false);

  const [showIssueSelectionModal, setShowIssueSelectionModal] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [selectedServiceType, setSelectedServiceType] = useState("All");
  const [selectedProject, setSelectedProject] = useState("All");
  const [issueSelectionSearch, setIssueSelectionSearch] = useState("");
  const [selectedIssueIds, setSelectedIssueIds] = useState<number[]>([]);

  const filteredIssueOptions = useMemo(() => {
    return (reportedIssues || []).filter((issue) => {
      const search = issueSelectionSearch.toLowerCase();
      return (
        !search ||
        (issue.issue || "").toLowerCase().includes(search) ||
        (issue.description || "").toLowerCase().includes(search)
      );
    });
  }, [reportedIssues, issueSelectionSearch]);

  const toggleIssueSelection = (issueId: number) => {
    setSelectedIssueIds((prev) =>
      prev.includes(issueId)
        ? prev.filter((id) => id !== issueId)
        : [...prev, issueId],
    );
  };

  const [collectionItemForm, setCollectionItemForm] = useState<CollectionForm>({
    serial_number: "",
    spare_part_collection_id: 0,
    registration_number: "",
  });

  const [otherCostForm, setOtherCostForm] = useState<OtherCostForm>({
    name: "",
    description: "",
    amount: "",
  });

  const getService = async (id: number) => {
    try {
      const response = await api.get(`/service/by_id/${id}`);
      setService(response.data);
    } catch (error) {
      alert(`Failed to fetch service record: ${JSON.stringify(error)}`);
    }
  };

  const getIssueData = async (id: number) => {
    try {
      const response = await api.get(`/reported_issue/by_car/${id}`);
      setReportedIssues(response.data || []);
    } catch (error) {
      alert(`Failed to fetch reported issues: ${JSON.stringify(error)}`);
    }
  };

  const getCollectionItemsUsed = async (id: number) => {
    try {
      const response = await api.get(`/spare_part/by_service/${id}`);
      setUsedCollectionItems(response.data || []);
    } catch (error) {
      alert(`Failed to fetch spare parts: ${JSON.stringify(error)}`);
    }
  };

  const getOtherCosts = async (id: number) => {
    try {
      const response = await api.get(`/other_cost/by_service/${id}`);
      setOtherCosts(response.data || []);
    } catch (error) {
      alert(`Failed to fetch other costs: ${JSON.stringify(error)}`);
    }
  };

  const getCollections = async () => {
    try {
      const response = await api.get("/spare_part_collection/all_collections/");
      setCollections(response.data || []);
    } catch (error) {
      alert(`Failed to fetch collections: ${JSON.stringify(error)}`);
    }
  };

  useEffect(() => {
    if (!Id) return;

    getService(Id);
    getCollectionItemsUsed(Id);
    getOtherCosts(Id);
    getIssueData(Number(service?.car_details?.id || 0));
  }, [Id]);

  useEffect(() => {
    if (!service?.car_details?.id) return;
    getIssueData(Number(service.car_details.id));
  }, [service?.car_details?.id]);

  useEffect(() => {
    getCollections();
  }, []);

  useEffect(() => {
    setCollectionItemForm((prev) => ({
      ...prev,
      registration_number: service?.car_details?.registration_number,
    }));
  }, [service?.car_details?.registration_number]);

  const serviceTypeOptions = useMemo(() => {
    const values = (service?.service_type || [])
      .map((item) => item.name)
      .filter(Boolean);
    return [
      { label: "All", value: "All" },
      ...values.map((name) => ({ label: name!, value: name! })),
    ];
  }, [service?.service_type]);
  const filteredIssues = useMemo(() => {
    return (reportedIssues || []).filter((issue) => {
      const matchesText =
        !searchText ||
        (issue.issue || "").toLowerCase().includes(searchText.toLowerCase()) ||
        (issue.description || "")
          .toLowerCase()
          .includes(searchText.toLowerCase());

      const matchesType =
        selectedServiceType === "All" ||
        (issue.service_type?.name || "").toLowerCase() ===
          selectedServiceType.toLowerCase();

      const matchesProject =
        selectedProject === "All" ||
        (issue.car_details?.project?.name || "").toLowerCase() ===
          selectedProject.toLowerCase();

      return matchesText && matchesType && matchesProject;
    });
  }, [reportedIssues, searchText, selectedServiceType, selectedProject]);

  const filteredSpareParts = useMemo(() => {
    return (usedCollectionItems || []).filter((item) => {
      const search = searchText.toLowerCase();
      return (
        !search ||
        (item.spare_part_collection?.name || "")
          .toLowerCase()
          .includes(search) ||
        (item.serial_number || "").toLowerCase().includes(search)
      );
    });
  }, [usedCollectionItems, searchText]);

  const totalSparePartCost = usedCollectionItems.reduce((sum, item) => {
    const value = Number(item.spare_part_collection?.initial_value || 0);
    const qty = Number(item.spare_part_collection?.initial_quantity || 1);
    return sum + (qty ? value / qty : 0);
  }, 0);

  const totalOtherCost = otherCosts.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  const collectionOptions = collections.map((collection) => ({
    label:
      `${collection.part_manufacturer?.name || ""} ${collection.name || ""}`.trim(),
    value: String(collection.id || ""),
  }));

  const addCollectionItem = async () => {
    const payload = {
      ...collectionItemForm,
      registration_number: service?.car_details?.registration_number,
      spare_part_collection_id: Number(
        collectionItemForm.spare_part_collection_id,
      ),
    };

    try {
      await api.post("/spare_part/", payload);
      if (Id) getCollectionItemsUsed(Id);
      setShowItemModal(false);
      setCollectionItemForm({
        serial_number: "",
        spare_part_collection_id: collections[0]?.id || 0,
        registration_number: service?.car_details?.registration_number,
      });
    } catch (error) {
      alert(`Failed to add spare part: ${JSON.stringify(error)}`);
    }
  };

  const addOtherCost = async () => {
    if (!Id || !otherCostForm.name.trim() || !otherCostForm.amount) {
      alert("Please provide a name and amount.");
      return;
    }

    try {
      await api.post(`/other_cost/${Id}/`, {
        name: otherCostForm.name,
        description: otherCostForm.description,
        amount: Number(otherCostForm.amount),
      });
      if (Id) getOtherCosts(Id);
      setShowOtherCostModal(false);
      setOtherCostForm({ name: "", description: "", amount: "" });
    } catch (error) {
      alert(`Failed to add other cost: ${JSON.stringify(error)}`);
    }
  };

  const renderIssueRow = ({ item }: { item: Issue }) => (
    <View style={styles.itemRow}>
      <Text style={[styles.itemCell, styles.midCell]}>
        {item.created_at?.split("T")[0] || "N/A"}
      </Text>
      <Text style={[styles.itemCell, styles.wideCell]}>
        {item.issue || "N/A"}
      </Text>
      <Text style={[styles.itemCell, styles.midCell]}>{item.score ?? 0}</Text>
      <Text style={[styles.itemCell, styles.midCell]}>
        {item.service ? "Resolved" : "Open"}
      </Text>
      <View style={styles.actionCell}>
        <TouchableOpacity style={styles.actionButton}>
          <Feather name="link" size={15} color="#2563eb" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Feather name="trash-2" size={15} color="#475569" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSparePartRow = ({ item }: { item: CollectionItem }) => (
    <View style={styles.itemRow}>
      <Text style={[styles.itemCell, styles.midCell]}>
        {item.created_at?.split("T")[0] || "N/A"}
      </Text>
      <Text style={[styles.itemCell, styles.wideCell]}>
        {item.spare_part_collection?.name || "N/A"}
      </Text>
      <Text style={[styles.itemCell, styles.midCell]}>
        {item.serial_number || "N/A"}
      </Text>
      <Text style={[styles.itemCell, styles.midCell]}>
        {(
          Number(item.spare_part_collection?.initial_value || 0) /
          Number(item.spare_part_collection?.initial_quantity || 1)
        ).toFixed(2)}
      </Text>
      <View style={styles.actionCell}>
        <TouchableOpacity style={styles.actionButton}>
          <Feather name="edit-2" size={15} color="#2563eb" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Feather name="trash-2" size={15} color="#475569" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderOtherCostRow = ({ item }: { item: OtherCost }) => (
    <View style={styles.itemRow}>
      <Text style={[styles.itemCell, styles.wideCell]}>
        {item.name || "N/A"}
      </Text>
      <Text style={[styles.itemCell, styles.wideCell]}>
        {item.description || "N/A"}
      </Text>
      <Text style={[styles.itemCell, styles.midCell]}>
        {Number(item.amount || 0).toFixed(2)}
      </Text>
      <Text style={[styles.itemCell, styles.midCell]}>
        {item.created_at?.split("T")[0] || "N/A"}
      </Text>
    </View>
  );

  return (
    <ScrollView
      style={styles.subContainer}
      contentContainerStyle={styles.subContainerContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.leftPanel}>
        <View style={styles.headerRowBlock}>
          <Text style={styles.pageTitle}>Vehicle Service</Text>
        </View>

        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Registration</Text>
            <Text style={styles.summaryValue}>
              {service?.car_details?.registration_number || "N/A"}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Project</Text>
            <Text style={styles.summaryValue}>
              {service?.car_details?.project?.name || "N/A"}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Mechanic</Text>
            <Text style={styles.summaryValue}>
              {service?.mechanic?.[0]?.user?.user_name || "N/A"}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Driver</Text>
            <Text style={styles.summaryValue}>
              {service?.car_details?.driver?.driver?.user?.user_name || "N/A"}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Service Mileage</Text>
            <Text style={styles.summaryValue}>
              {service?.mileage_on_delivery || 0} {service?.mileage_unit || ""}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Service Date</Text>
            <Text style={styles.summaryValue}>
              {service?.start_date?.split("T")[0] || "N/A"}
            </Text>
          </View>
        </View>

        <View style={styles.sectionBox}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <View style={styles.summaryRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>
                {usedCollectionItems.length}
              </Text>
              <Text style={styles.metricLabel}>Items used</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>
                {totalSparePartCost.toFixed(2)}
              </Text>
              <Text style={styles.metricLabel}>Spare parts</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>
                {totalOtherCost.toFixed(2)}
              </Text>
              <Text style={styles.metricLabel}>Other costs</Text>
            </View>
          </View>
        </View>
        <View style={styles.sectionBox}>
          <Text style={styles.sectionTitle}>Service Types</Text>

          <View style={styles.serviceTable}>
            <View style={styles.serviceTableHeader}>
              <Text style={[styles.headerText, { flex: 1.6 }]}>Type</Text>
              <Text style={[styles.headerText, { flex: 0.8 }]}>Priority</Text>
              <Text style={[styles.headerText, { flex: 0.8 }]}>Interval</Text>
              <Text style={[styles.headerText, { flex: 0.8 }]}>Mileage</Text>
            </View>

            {(service?.service_type || []).map((item) => (
              <View key={item.id} style={styles.serviceTableRow}>
                <Text style={[styles.rowText, { flex: 1.6 }]}>
                  {item.name || "N/A"}
                </Text>
                <View
                  style={[
                    styles.priorityBadge,
                    item.priority === "P1"
                      ? styles.priorityP1
                      : item.priority === "P2"
                        ? styles.priorityP2
                        : styles.priorityP3,
                  ]}
                >
                  <Text style={styles.priorityText}>
                    {item.priority || "P3"}
                  </Text>
                </View>
                <Text style={[styles.rowText, { flex: 0.8 }]}>
                  {item.mileage_interval || 0}
                </Text>
                <Text style={[styles.rowText, { flex: 0.8 }]}>
                  {item.previous_service_mileage || 0}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.rightPanel}>
        <View style={styles.tablePanel}>
          <View style={styles.tableHeaderLine}>
            <Text style={styles.tableTitle}>Reported Issues</Text>
            <TouchableOpacity
              style={styles.smallPrimaryButton}
              onPress={() => setShowOtherCostModal(true)}
            >
              <Feather name="plus" size={14} color="#fff" />
              <Text style={styles.smallPrimaryText}>Resolve</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.table}>
            <View style={styles.headerRow}>
              <Text style={[styles.headerText, styles.midCell]}>Date</Text>
              <Text style={[styles.headerText, styles.wideCell]}>Issue</Text>
              <Text style={[styles.headerText, styles.midCell]}>Score</Text>
              <Text style={[styles.headerText, styles.midCell]}>Status</Text>
              <Text style={[styles.headerText, styles.actionCell]}> </Text>
            </View>
            <FlatList
              data={filteredIssues}
              renderItem={renderIssueRow}
              keyExtractor={(item, index) => `${item.id || index}`}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>

        <View style={styles.tablePanel}>
          <View style={styles.tableHeaderLine}>
            <Text style={styles.tableTitle}>Spare Parts Used</Text>
            <TouchableOpacity
              style={styles.smallPrimaryButton}
              onPress={() => setShowItemModal(true)}
            >
              <Feather name="plus" size={14} color="#fff" />
              <Text style={styles.smallPrimaryText}>Add</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.table}>
            <View style={styles.headerRow}>
              <Text style={[styles.headerText, styles.midCell]}>Date</Text>
              <Text style={[styles.headerText, styles.wideCell]}>Name</Text>
              <Text style={[styles.headerText, styles.midCell]}>Serial</Text>
              <Text style={[styles.headerText, styles.midCell]}>Cost</Text>
              <Text style={[styles.headerText, styles.actionCell]}> </Text>
            </View>
            <FlatList
              data={filteredSpareParts}
              renderItem={renderSparePartRow}
              keyExtractor={(item, index) =>
                `${item.id || item.serial_number || index}`
              }
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>

        <View style={styles.tablePanel}>
          <View style={styles.tableHeaderLine}>
            <Text style={styles.tableTitle}>Other Costs</Text>
            <TouchableOpacity
              style={styles.smallPrimaryButton}
              onPress={() => setShowOtherCostModal(true)}
            >
              <Feather name="plus" size={14} color="#fff" />
              <Text style={styles.smallPrimaryText}>Add</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.table}>
            <View style={styles.headerRow}>
              <Text style={[styles.headerText, styles.wideCell]}>Name</Text>
              <Text style={[styles.headerText, styles.wideCell]}>
                Description
              </Text>
              <Text style={[styles.headerText, styles.midCell]}>Amount</Text>
              <Text style={[styles.headerText, styles.midCell]}>Date</Text>
            </View>
            <FlatList
              data={otherCosts}
              renderItem={renderOtherCostRow}
              keyExtractor={(item, index) => `${item.id || index}`}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </View>

      <Modal
        visible={showItemModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowItemModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Spare Part</Text>
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Serial Number</Text>
              <TextInput
                value={collectionItemForm.serial_number}
                onChangeText={(text) =>
                  setCollectionItemForm((prev) => ({
                    ...prev,
                    serial_number: text,
                  }))
                }
                style={styles.textInput}
                placeholder="Enter serial number"
                placeholderTextColor="#94a3b8"
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Part Collection</Text>
              <DropDownList
                title="Select item"
                items={collectionOptions}
                selectedValue={String(
                  collectionItemForm.spare_part_collection_id || "",
                )}
                onSelectItem={(value) =>
                  setCollectionItemForm((prev) => ({
                    ...prev,
                    spare_part_collection_id: Number(value),
                  }))
                }
                style={styles.filterInput}
              />
            </View>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => setShowItemModal(false)}
              >
                <Text style={styles.secondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={addCollectionItem}
              >
                <Text style={styles.primaryButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showOtherCostModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowOtherCostModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { width: 520 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Issues</Text>
            </View>

            <TextInput
              style={[styles.textInput, { marginBottom: 12 }]}
              value={issueSelectionSearch}
              onChangeText={setIssueSelectionSearch}
              placeholder="Search issues"
              placeholderTextColor="#94a3b8"
            />

            <View style={[styles.fieldBlock, { maxHeight: 320 }]}>
              <ScrollView
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 8 }}
              >
                {filteredIssueOptions.length > 0 ? (
                  filteredIssueOptions.map((issue) => {
                    const isSelected = selectedIssueIds.includes(
                      Number(issue.id),
                    );

                    return (
                      <TouchableOpacity
                        key={issue?.id}
                        activeOpacity={0.8}
                        onPress={() =>
                          toggleIssueSelection(Number(issue.id || 0))
                        }
                        style={[
                          styles.selectIssueRow,
                          isSelected && styles.selectIssueRowSelected,
                        ]}
                      >
                        <View
                          style={[
                            styles.selectIssueCheck,
                            isSelected && styles.selectIssueCheckSelected,
                          ]}
                        >
                          {isSelected ? (
                            <Feather name="check" size={12} color="#fff" />
                          ) : null}
                        </View>

                        <View style={{ flex: 1 }}>
                          <Text style={styles.selectIssueTitle}>
                            {issue.issue || "Issue"}
                          </Text>
                          <Text style={styles.selectIssueMeta}>
                            {issue.created_at?.split("T")[0] || "N/A"} • Score:{" "}
                            {issue.score ?? 0}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })
                ) : (
                  <Text style={styles.emptyText}>
                    No matching issues found.
                  </Text>
                )}
              </ScrollView>
            </View>
            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => setShowOtherCostModal(false)}
              >
                <Text style={styles.secondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={addOtherCost}
              >
                <Text style={styles.primaryButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        visible={showIssueSelectionModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowIssueSelectionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { width: 520 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Issues</Text>
            </View>

            <TextInput
              style={[styles.textInput, { marginBottom: 12 }]}
              value={issueSelectionSearch}
              onChangeText={setIssueSelectionSearch}
              placeholder="Search issues"
              placeholderTextColor="#94a3b8"
            />

            <View style={[styles.fieldBlock, { maxHeight: 320 }]}>
              <ScrollView
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 8 }}
              >
                {filteredIssueOptions.length > 0 ? (
                  filteredIssueOptions.map((issue) => {
                    const isSelected = selectedIssueIds.includes(
                      Number(issue.id),
                    );

                    return (
                      <TouchableOpacity
                        key={issue?.id}
                        activeOpacity={0.8}
                        onPress={() =>
                          toggleIssueSelection(Number(issue.id || 0))
                        }
                        style={[
                          styles.selectIssueRow,
                          isSelected && styles.selectIssueRowSelected,
                        ]}
                      >
                        <View
                          style={[
                            styles.selectIssueCheck,
                            isSelected && styles.selectIssueCheckSelected,
                          ]}
                        >
                          {isSelected ? (
                            <Feather name="check" size={12} color="#fff" />
                          ) : null}
                        </View>

                        <View style={{ flex: 1 }}>
                          <Text style={styles.selectIssueTitle}>
                            {issue.issue || "Issue"}
                          </Text>
                          <Text style={styles.selectIssueMeta}>
                            {issue.created_at?.split("T")[0] || "N/A"} • Score:{" "}
                            {issue.score ?? 0}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })
                ) : (
                  <Text style={styles.emptyText}>
                    No matching issues found.
                  </Text>
                )}
              </ScrollView>
            </View>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => {
                  setSelectedIssueIds([]);
                  setIssueSelectionSearch("");
                  setShowIssueSelectionModal(false);
                }}
              >
                <Text style={styles.secondaryText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => {
                  alert(`Selected ${selectedIssueIds.length} issue(s).`);
                  setIssueSelectionSearch("");
                  setShowIssueSelectionModal(false);
                }}
              >
                <Text style={styles.primaryButtonText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    backgroundColor: "#f4f7fb",
    // backgroundColor: "transparent",
  },

  subContainerContent: {
    flexDirection: "row",
    gap: 16,
    width: screenWidth * 0.96,
    minHeight: screenHeight * 0.9,
    padding: 0,
    paddingBottom: 24,
    backgroundColor: "#f4f7fb",
    // backgroundColor: "transparent",
  },

  leftPanel: {
    flex: 0.9,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 10,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },

  rightPanel: {
    flex: 1.3,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 10,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },

  headerRowBlock: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  pageTitle: {
    color: "#14213d",
    fontSize: 18,
    fontWeight: "700",
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#0f172a",
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },
  smallPrimaryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#0f172a",
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  smallPrimaryText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 12,
  },
  summaryCard: {
    width: "48%",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 10,
  },
  summaryLabel: {
    fontSize: 11,
    color: "#64748b",
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 13,
    color: "#0f172a",
    fontWeight: "600",
  },
  sectionBox: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    color: "#1f2937",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 10,
  },
  serviceTable: {
    width: "100%",
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#fff",
  },
  serviceTableHeader: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  serviceTableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: "#eef2f7",
  },
  headerText: {
    color: "#334155",
    fontSize: 12.5,
    fontWeight: "700",
  },
  rowText: {
    color: "#475569",
    fontSize: 12.5,
  },
  priorityBadge: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    minWidth: 42,
    paddingVertical: 4,
    paddingHorizontal: 6,
    marginHorizontal: 4,
  },
  priorityP1: { backgroundColor: "#dc2626" },
  priorityP2: { backgroundColor: "#ea580c" },
  priorityP3: { backgroundColor: "#64748b" },
  priorityText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  summaryRow: {
    flexDirection: "row",
    gap: 8,
  },
  metricBox: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  metricValue: {
    color: "#0f172a",
    fontSize: 20,
    fontWeight: "700",
  },
  metricLabel: {
    color: "#64748b",
    fontSize: 11,
    marginTop: 4,
  },
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  lookupInput: {
    flex: 1,
    minHeight: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#dfe7f2",
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    color: "#0f172a",
  },
  filterInput: {
    minHeight: 42,
    backgroundColor: "#ffffff",
    borderColor: "#dfe7f2",
  },
  tablePanel: {
    marginBottom: 12,
  },
  tableHeaderLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  tableTitle: {
    color: "#1f2937",
    fontSize: 15,
    fontWeight: "500",
  },
  table: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: "#eef2f7",
  },
  itemCell: {
    color: "#475569",
    fontSize: 12.5,
    lineHeight: 18,
  },
  wideCell: { flex: 1.7 },
  midCell: { flex: 1.1 },
  actionCell: { flex: 0.8, alignItems: "flex-end" },
  actionButton: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#eef2ff",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(15, 23, 42, 0.35)",
  },
  modalCard: {
    width: 430,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 18,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  modalHeader: {
    marginBottom: 12,
  },
  modalTitle: {
    color: "#14213d",
    fontSize: 22,
    fontWeight: "700",
  },
  fieldBlock: {
    marginBottom: 12,
  },
  fieldLabel: {
    color: "#334155",
    fontSize: 12.5,
    fontWeight: "600",
    marginBottom: 8,
  },
  textInput: {
    width: "100%",
    minHeight: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#dfe7f2",
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    color: "#0f172a",
  },
  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 8,
  },
  secondaryButton: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    backgroundColor: "#eef2ff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#dfe7f2",
  },
  secondaryText: {
    color: "#1e3a8a",
    fontSize: 14,
    fontWeight: "700",
  },

  selectIssueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    backgroundColor: "#ffffff",
    marginBottom: 8,
  },

  selectIssueRowSelected: {
    borderColor: "#0f172a",
    backgroundColor: "#f8fafc",
  },

  selectIssueCheck: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },

  selectIssueCheckSelected: {
    backgroundColor: "#0f172a",
    borderColor: "#0f172a",
  },

  selectIssueTitle: {
    color: "#0f172a",
    fontSize: 13,
    fontWeight: "600",
  },

  selectIssueMeta: {
    color: "#64748b",
    fontSize: 11.5,
    marginTop: 2,
  },

  emptyText: {
    color: "#64748b",
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 16,
  },
});

export default ServiceScreen;
