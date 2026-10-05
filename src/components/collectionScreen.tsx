import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
const screenHeight = dimensions.height;

type User = {
  user_name?: string;
  email?: string;
  is_active: boolean;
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

type Driver = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  user: User;
  created_at?: string;
};

type CarDriver = {
  car_details_id?: number;
  driver_id?: number;
  driver: Driver;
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
  car: Car;
  project: Project;
  driver: CarDriver;
  id?: number;
  created_at?: string;
};

type Manufacturer = {
  name?: string;
  id?: number;
  created_at?: string;
};

type Compatibility = {
  car_id: 0;
  collection_id: 0;
  car_details: CarDetails;
  collection: Collection;
  id: 0;
};

type Collection = {
  manufacturer_id?: number;
  name?: string;
  initial_quantity?: number;
  initial_value?: number;
  current_quantity?: number;
  current_value?: number;
  quantity?: number;
  total_value?: number;
  part_manufacturer: Manufacturer;
  compatibilities: [Compatibility];
  id?: number;
  created_at?: string;
};

type CollectionItem = {
  service_id?: number;
  serial_number?: string;
  spare_part_collection: {
    manufacturer_id?: number;
    name?: string;
    initial_quantity?: number;
    initial_value?: number;
    current_quantity?: number;
    current_value?: number;
    id?: number;
    created_at?: string;
  };
  service: {
    provider_id?: number;
    car_details_id?: number;
    total_cost?: number;
    start_date?: string;
    finish_date?: string;
    car_details: CarDetails;
  };
  id?: number;
  created_at?: string;
};

type collectionItemFrom = {
  serial_number?: string;
  spare_part_collection_id?: number;
  registration_number?: string;
};

type CollectionStats = {
  initial_qnt: 0;
  current_qnt: 0;
  initial_value: 0;
  current_value: 0;
};

const CollectionScreen = ({ Id }: { Id: number }) => {
  const [collection, setCollection] = useState<Collection>();
  const [collectionItems, setCollectionItems] = useState<CollectionItem[]>([]);
  const [compatible, setCompatible] = useState<Compatibility[]>([]);
  const [collectionItemModal, setCollectionItemModal] =
    useState<boolean>(false);
  const [collectionItemForm, setCollectionItemForm] =
    useState<collectionItemFrom>({
      serial_number: "",
      spare_part_collection_id: Id,
      registration_number: "",
    });
  const [collectionStats, setCollectionStats] = useState<CollectionStats>({
    initial_qnt: 0,
    current_qnt: 0,
    initial_value: 0,
    current_value: 0,
  });

  const getCollectionstats = async () => {
    try {
      const response = await api.get(
        "/statistics/spare_part_collections_stats",
      );
      setCollectionStats(response.data);
    } catch (error) {
      alert(`error trying to get cof stats: ${error}`);
    }
  };
  const [selectedCollectionItem, setSelectedCollectionItem] =
    useState<CollectionItem>();

  const router = useRouter();

  const selected = (item: CollectionItem) => {
    setSelectedCollectionItem(item);
    setCollectionItemForm((prev) => ({
      ...prev,
      serial_number: item?.serial_number,
    }));
    setCollectionItemModal(true);
  };
  const getCollection = async (id: number) => {
    try {
      const response = await api.get(`/spare_part_collection/${id}`);
      setCollection(response.data);
    } catch (error) {
      alert(`Failed to fetch sparepart collection: ${JSON.stringify(error)}`);
    }
  };

  const getCollectionItems = async (id: number) => {
    try {
      const response = await api.get(`/spare_part/by_collection/${id}`);
      setCollectionItems(response.data);
      // alert(`collectionItems: ${JSON.stringify(response.data)}`);
    } catch (error) {
      alert(`Failed to fetch used spareparts: ${JSON.stringify(error)}`);
    }
  };

  useEffect(() => {
    setCollectionItemModal(true);
  }, [selectedCollectionItem]);

  useEffect(() => {
    getCollection(Id);
    if (collection?.compatibilities) {
      setCompatible(collection?.compatibilities);
    }
    getCollectionItems(Id);
    getCollectionstats();
  }, [Id]);

  const {
    subContainer,
    collectionDetails,
    mainDetails,
    detailRow,
    detailRowTitle,
    detailRowTitleText,
    detailRowContent,
    detailRowContentText,
    dashboardContainer,
    dashboardElement,
    dashboardElementContent,
    dashboardElementContentText,
    dashboardElementTitle,
    dashboardElementTitleText,
    compatibility,
    sectionTitle,
    sectionButton,
    sectionTitleText,
    spareParts,
    sparePartsTable,
    headerRow,
    headerCell,
    wideHeaderCell,
    midHeaderCell,
    thinHeaderCell,
    pressableTextStyle,
    listStyle,
    itemRow,
    itemCell,
    wideItemCell,
    midItemCell,
    thinItemCell,
    priorityCell,
    actionCell,
    actionButton,
    rowIcon,

    existingOverlay,
    formContainer,
    sectionContainer,
    fieldContainer,
    textInput,
    titleText,
    fieldText,
    sectionRow,
    formButton,
    formButtonText,
  } = styles;

  const renderCompatibility = ({ item }: { item: Compatibility }) => {
    return (
      <View style={itemRow}>
        <Text style={[itemCell, wideItemCell]}>
          {item?.car_details?.car?.brand_name}{" "}
          {item?.car_details?.car?.model_name}
        </Text>
        <Text style={[itemCell, thinItemCell]}>
          {item?.car_details?.registration_number}
        </Text>
        <Text style={[itemCell, midItemCell]}>
          {item?.car_details?.car?.year_of_make?.split("T")[0]}
        </Text>
        <Text style={[itemCell, thinItemCell]}>
          {item?.car_details?.car?.chassis_number}
        </Text>
      </View>
    );
  };

  const renderUsedSparePart = ({ item }: { item: CollectionItem }) => {
    return (
      <View
        style={[
          itemRow,
          {
            backgroundColor: "transparent",
          },
        ]}
      >
        <Text style={[itemCell, wideItemCell]}>
          {item?.created_at?.split("T")[0]}
        </Text>
        <Text style={[itemCell, wideItemCell]}>{item?.serial_number}</Text>

        <Pressable
          style={[itemCell, wideItemCell]}
          onPress={() => setSelectedCollectionItem(item)}
        >
          <Text style={pressableTextStyle}>
            {item?.service?.car_details?.registration_number}
          </Text>
        </Pressable>
        <Pressable style={[itemCell, thinItemCell]} onPress={() => {}}>
          <Text style={pressableTextStyle}>
            {item?.service?.car_details?.project?.name}
          </Text>
        </Pressable>
        <Pressable style={[itemCell, wideItemCell]} onPress={() => {}}>
          <Text style={pressableTextStyle}>
            {item?.service?.car_details?.driver?.driver?.user?.user_name}
          </Text>
        </Pressable>
        <Text style={[itemCell, thinItemCell]}>
          {Number(item?.spare_part_collection?.initial_value) /
            Number(item?.spare_part_collection?.initial_quantity)}
        </Text>
        <View style={actionCell}>
          <TouchableOpacity
            onPress={() => {
              selected(item);
            }}
            style={[actionButton, { opacity: item?.service ? 0.5 : 10 }]}
            disabled={item?.service ? true : false}
          >
            <Feather name="link" size={15} color={"blue"} style={rowIcon} />
            <Text style={{ fontSize: 13, color: "blue" }}>use</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => {}} style={actionButton}>
            <Feather
              name="trash-2"
              size={15}
              color={"#2B3856"}
              style={rowIcon}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const handleOnchange = (name: string, value: string) => {
    setCollectionItemForm((prev) => ({ ...prev, [name]: value }));
  };

  const getService = async (carDetailsId: number) => {
    try {
      const response = await api.get(`/service/by_car/${carDetailsId}`);
    } catch (error) {
      alert(`failed to get cars service record`);
    }
  };
  const handleSubmit = async () => {
    const formData = { ...collectionItemForm };
    if (!formData.registration_number?.trim()) {
      delete formData.registration_number;
    }
    alert(`formData: ${JSON.stringify(formData)}`);
    console.log(`formData: ${JSON.stringify(formData)}`);
    if (!selectedCollectionItem?.id) {
      try {
        const response = await api.post("/spare_part/", formData);
        getCollectionItems(Id);
        alert("successfully created collection item record");
        setCollectionItemForm({
          serial_number: "",
          spare_part_collection_id: Id,
          registration_number: "",
        });
      } catch (error) {
        alert(`failed to create collection item record`);
      }
    } else {
      try {
        const response = await api.patch(
          `/spare_part/${selectedCollectionItem?.id}/`,
          formData,
        );
        getCollectionItems(Id);
        alert("successfully updated collection item record");
        setCollectionItemForm({
          serial_number: "",
          spare_part_collection_id: Id,
          registration_number: "",
        });
      } catch (error) {
        alert(`failed to updatedcollection item record`);
      }
    }
  };

  return (
    <View style={subContainer}>
      <View style={collectionDetails}>
        <View style={mainDetails}>
          <View style={detailRow}>
            <View style={detailRowTitle}>
              <Text
                style={[
                  detailRowTitleText,
                  { color: "#36454F", fontSize: 25, fontWeight: 500 },
                ]}
              >
                Name
              </Text>
            </View>
            <View style={detailRowContent}>
              <Text
                style={[
                  detailRowContentText,
                  { color: "#36454F", fontSize: 25, fontWeight: 500 },
                ]}
              >
                : {collection?.name}
              </Text>
            </View>
          </View>
          <View style={detailRow}>
            <View style={detailRowTitle}>
              <Text
                style={[detailRowTitleText, { color: "#36454F", fontSize: 20 }]}
              >
                Manufacturer
              </Text>
            </View>
            <View style={detailRowContent}>
              <Text
                style={[
                  detailRowContentText,
                  { color: "#36454F", fontSize: 20 },
                ]}
              >
                : {collection?.part_manufacturer?.name}
              </Text>
            </View>
          </View>
          <View style={dashboardContainer}>
            <View style={dashboardElement}>
              <View style={dashboardElementContent}>
                <Text style={dashboardElementContentText}>
                  {collection?.initial_quantity}
                </Text>
              </View>
              <View style={dashboardElementTitle}>
                <Text style={dashboardElementTitleText}>Initial Quantity</Text>
              </View>
            </View>

            <View style={dashboardElement}>
              <View style={dashboardElementContent}>
                <Text style={dashboardElementContentText}>
                  {collection?.current_quantity}
                </Text>
              </View>
              <View style={dashboardElementTitle}>
                <Text style={dashboardElementTitleText}>Current Quantity</Text>
              </View>
            </View>
          </View>
          <View style={dashboardContainer}>
            <View style={dashboardElement}>
              <View style={dashboardElementContent}>
                <Text style={dashboardElementContentText}>
                  {collection?.initial_value}
                </Text>
              </View>
              <View style={dashboardElementTitle}>
                <Text style={dashboardElementTitleText}>Initial Value</Text>
              </View>
            </View>

            <View style={dashboardElement}>
              <View style={dashboardElementContent}>
                <Text style={dashboardElementContentText}>
                  {collection?.current_value}
                </Text>
              </View>
              <View style={dashboardElementTitle}>
                <Text style={dashboardElementTitleText}>Current Value</Text>
              </View>
            </View>
          </View>
          <View style={sectionTitle}>
            <Text style={sectionTitleText}>Compatible Cars</Text>
          </View>
          <View style={compatibility}>
            <View style={headerRow}>
              <Text style={[headerCell, wideHeaderCell]}>Name</Text>
              <Text style={[headerCell, thinHeaderCell]}>Reg No</Text>
              <Text style={[headerCell, midHeaderCell]}>Model Year</Text>
              <Text style={[headerCell, thinHeaderCell]}>Chasis No</Text>
            </View>
            <FlatList
              data={collection?.compatibilities}
              renderItem={renderCompatibility}
              keyExtractor={(item, index) =>
                item?.id?.toString() || index.toString()
              }
              scrollEnabled
              nestedScrollEnabled
              style={{ flex: 1 }}
              contentContainerStyle={listStyle}
            />
          </View>
        </View>
      </View>
      <View style={spareParts}>
        <View style={sectionTitle}>
          <Text style={sectionTitleText}>Collection Items</Text>
          <TouchableOpacity
            onPress={() => setCollectionItemModal(true)}
            style={sectionButton}
          >
            <Feather name="plus" size={16} color={"white"} />
            Item
          </TouchableOpacity>
        </View>
        <View style={sparePartsTable}>
          <View style={headerRow}>
            <Text style={[headerCell, wideHeaderCell]}>Date</Text>
            <Text style={[headerCell, wideHeaderCell]}>SN</Text>
            <Text style={[headerCell, wideHeaderCell]}>Reg No</Text>
            <Text style={[headerCell, thinHeaderCell]}>Project</Text>
            <Text style={[headerCell, wideHeaderCell]}>Driver</Text>
            <Text style={[headerCell, thinHeaderCell]}>Cost</Text>
            <Text style={actionCell}></Text>
          </View>
          <FlatList
            data={collectionItems}
            renderItem={renderUsedSparePart}
            keyExtractor={(item, index) =>
              item?.serial_number?.toString() || index.toString()
            }
            scrollEnabled
            nestedScrollEnabled
            style={{ flex: 1 }}
            contentContainerStyle={listStyle}
          />
        </View>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={collectionItemModal}
        onRequestClose={() => setCollectionItemModal(false)}
      >
        <View style={existingOverlay}>
          <View style={formContainer}>
            <View style={[sectionTitle, { justifyContent: "center" }]}>
              <Text style={sectionTitleText}>Add Collection Item</Text>
            </View>
            <View style={sectionContainer}>
              <View style={fieldContainer}>
                <Text style={fieldText}>Serial Number</Text>
                <TextInput
                  style={textInput}
                  value={collectionItemForm.serial_number}
                  onChangeText={(text) => handleOnchange("serial_number", text)}
                  placeholder="Enter serial number"
                />
              </View>
              <View style={fieldContainer}>
                <Text style={fieldText}>Registration Number</Text>
                <TextInput
                  style={textInput}
                  value={collectionItemForm.registration_number}
                  onChangeText={(text) =>
                    handleOnchange("registration_number", text)
                  }
                  placeholder="Enter serial number"
                />
              </View>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                position: "relative",
                width: "100%",
                height: "auto",
                padding: 10,
              }}
            >
              <TouchableOpacity
                onPress={() => setCollectionItemModal(false)}
                style={[
                  formButton,
                  {
                    paddingVertical: 3,
                    backgroundColor: "transparent",
                    borderWidth: 1,
                    borderColor: "black",
                  },
                ]}
              >
                <Text
                  style={[formButtonText, { color: "black", fontWeight: 500 }]}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleSubmit()}
                style={formButton}
              >
                <Text style={formButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    position: "relative",
    columnGap: 20,
    width: screenWidth * 0.9,
    height: screenHeight * 0.9,
    borderWidth: 0,
  },

  collectionDetails: {
    flex: 0.7,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    columnGap: 20,
    width: 450,
    height: "100%",
    marginBottom: 10,
    backgroundColor: "transparent",
    padding: 1,
  },

  mainDetails: {
    width: "100%",
    height: 400,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    columnGap: 5,
    width: "100%",
    height: "10%",
    backgroundColor: "transparent",
    marginBottom: 10,
  },
  detailRowTitle: {
    alignItems: "flex-start",
    justifyContent: "center",
    width: "30%",
    height: "100%",
  },
  detailRowTitleText: {
    marginLeft: 10,
  },
  detailRowContent: {
    alignItems: "flex-start",
    justifyContent: "center",
    width: "70%",
    height: "100%",
  },
  detailRowContentText: {},

  dashboardContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    columnGap: 5,
    width: "100%",
    height: "15%",
    backgroundColor: "transparent",
    marginBottom: 10,
  },
  dashboardElement: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    rowGap: 2,
    width: "49%",
    height: "98%",
    paddingVertical: 5,
    paddingHorizontal: 5,
    backgroundColor: "#f8f9fa",
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 3,
  },
  dashboardElementContent: {
    alignItems: "flex-start",
    justifyContent: "flex-end",
    position: "relative",
    width: "95%",
    height: "70%",
  },

  dashboardElementContentText: {
    color: "#666A6D",
    fontSize: 22,
    marginLeft: 2,
  },

  dashboardElementTitle: {
    alignItems: "flex-start",
    justifyContent: "center",
    position: "relative",
    width: "95%",
    height: "30%",
    color: "#2B3856",
    textAlign: "center",
    borderRadius: 10,
  },

  dashboardElementTitleText: {
    color: "gray",
    fontSize: 11,
    fontStyle: "normal",
    fontWeight: 400,
    marginLeft: 2,
  },
  compatibility: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    columnGap: 20,
    width: "100%",
    height: "66%",
    backgroundColor: "#f8f9fa",
    padding: 10,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 1.5, height: 1.3 },
    shadowOpacity: 0.13,
    shadowRadius: 6,
    elevation: 3,
  },

  sectionTitle: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    width: "100%",
    height: 40,
  },

  sectionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    columnGap: 5,
    minWidth: 80,
    maxWidth: "auto",
    height: 26,
    color: "white",
    fontSize: 14,
    padding: 10,
    backgroundColor: "#4f5769",
    marginRight: 6,
    borderRadius: 10,
  },

  sectionTitleText: {
    textAlign: "center",
    fontFamily: "TimesNewRoman",
    fontWeight: 500,
    fontSize: 19,
    color: "#2B3856",
  },

  spareParts: {
    flex: 1,
    rowGap: 1,
    width: 600,
    height: "100%",
  },

  sparePartsTable: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    columnGap: 20,
    width: "100%",
    height: "100%",
    backgroundColor: "#f8f9fa",
    padding: 5,
    borderRadius: 15,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 1.5, height: 1.3 },
    shadowOpacity: 0.13,
    shadowRadius: 6,
    elevation: 3,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    columnGap: 5,
    width: "100%",
    height: 30,
    backgroundColor: "#E4E6EB",
    borderRadius: 10,
    borderBottomStartRadius: 0,
    borderBottomEndRadius: 0,
    padding: 1,
    textAlignVertical: "center",
  },

  headerCell: {
    textAlign: "left",
    fontSize: 15,
    fontWeight: 400,
    color: "#2B3856",
    borderWidth: 0,
    borderColor: "gray",
    marginLeft: 1,
  },

  wideHeaderCell: {
    flex: 1.5,
  },

  midHeaderCell: {
    flex: 1,
  },

  thinHeaderCell: {
    flex: 0.8,
  },

  pressableTextStyle: {
    fontSize: 13,
    color: "#2B3856",
  },

  actionHeaderCell: {
    flex: 1,
    marginLeft: 4,
  },

  listStyle: {
    flex: 1,
    width: "100%",
    backgroundColor: "#f8f9fa",
    borderBottomStartRadius: 15,
    borderBottomEndRadius: 15,
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    minHeight: 40,
    maxHeight: "auto",
    marginBottom: 2,
  },

  itemCell: {
    lineHeight: 30,
    textAlign: "left",
    color: "#6F7678",
    fontSize: 13,
    fontWeight: 400,
    borderWidth: 0,
    borderColor: "gray",
    marginLeft: 4,
  },

  wideItemCell: {
    flex: 1.5,
  },

  midItemCell: {
    flex: 1,
  },

  thinItemCell: {
    flex: 0.8,
  },

  priorityCell: {
    color: "white",
    textAlign: "center",
    marginHorizontal: 5,
  },

  actionCell: {
    flex: 1.2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },

  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "auto",
    color: "blue",
    fontWeight: 300,
    margin: 1,
    borderRadius: 15,
    backgroundColor: "#f8f9fa",
    padding: 2,
  },

  rowIcon: {
    borderWidth: 0,
    borderColor: "transparent",
    marginHorizontal: 5,
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
  },

  // Modal and Form Styling
  existingOverlay: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eceff5",
  },

  formContainer: {
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 15,
    width: 400,
    height: 250,
    marginTop: 15,
    marginBottom: 25,
    paddingVertical: 10,
    paddingHorizontal: 0,
    backgroundColor: "transparent",
  },

  sectionContainer: {
    flexDirection: "column",
    justifyContent: "space-evenly",
    rowGap: 5,
    width: "100%",
    height: 180,
    paddingHorizontal: 5,
    paddingVertical: 0,
    borderRadius: 10,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  sectionRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    width: "100%",
    height: 28,
    borderRadius: 10,
    padding: 0,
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

  largeSectionContainer: {
    flex: 0.2,
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: "white",
  },
  smallFieldContainer: {
    width: "49%",
  },

  fieldText: {
    flex: 1,
    color: "#060c1aff",
    fontSize: 14,
    fontWeight: 400,
    width: "100%",
    height: 20,
  },

  titleText: {
    fontSize: 14,
    fontWeight: 400,
  },

  textInput: {
    textAlign: "left",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    width: "100%",
    minHeight: 30,
    maxHeight: "auto",
    color: "#3d474eff",
    fontSize: 13,
    backgroundColor: "#f8f9fa",
    borderColor: "transparent",
    borderWidth: 1,
    borderRadius: 10,
  },

  formButton: {
    flexDirection: "row",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    textAlignVertical: "center",
    width: "auto",
    paddingVertical: 5,
    paddingHorizontal: 30,
    backgroundColor: "black",
    marginTop: 5,
    marginBottom: 15,
    borderRadius: 15,
  },

  formButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: 400,
    marginBottom: 2,
  },
});
export default CollectionScreen;
