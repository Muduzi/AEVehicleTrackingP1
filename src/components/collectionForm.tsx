import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";

import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { FlatList, ScrollView } from "react-native-gesture-handler";
import api from "./api";

interface CollectionFormProps {
  ID: number;
  Purpose: string;
}

type Collection = {
  manufacturer_id?: number;
  manufacturer?: {
    name?: string;
    id?: number;
  };
  name?: string;
  quantity?: number;
  total_value?: number;
  id?: number;
  created_at?: string;
};

type CollectionForm = {
  manufacturer?: {
    name?: string;
  };
  name?: string;
  quantity?: number;
  total_value?: number;
};

type Manufacturer = {
  id?: number;
  name?: string;
};

const CollectionForm = ({ ID, Purpose }: CollectionFormProps) => {
  const [collection, setCollection] = useState<Collection>({});
  const [existingManufacturers] = useState<Manufacturer[]>([]);
  const [existingModal, setExistingModal] = useState<boolean>(false);
  const [addNewModal, setAddNewModal] = useState<boolean>(false);
  const [searchItem, setSearchItem] = useState("");
  const [searchInputOnFocus, setSearchInputOnFocus] = useState(false);
  const [searchOnFocus, setSearchOnFocus] = useState<boolean>(false);
  const [collectionForm, setCollectionForm] = useState<CollectionForm>({
    manufacturer: {
      name: "",
    },
    name: "",
    quantity: 0,
    total_value: 0,
  });

  const router = useRouter();

  const handleOnchange = (text: string, fieldName: string) => {
    if (fieldName === "manufacturer") {
      setCollection((prev) => ({
        ...prev,
        manufacturer: { ...prev, [fieldName]: text },
      }));

      setCollectionForm((prev) => ({
        ...prev,
        manufacturer: { ...prev, [fieldName]: text },
      }));
    } else if (fieldName === "quantity" || fieldName === "total_value") {
      const input = Number(text);

      if (Number.isNaN(input)) {
        // add styling for the input type is wrong

        alert("Not Int /n Input should be integer values");
      } else {
        setCollection((prev) => ({
          ...prev,
          [fieldName]: input,
        }));

        setCollectionForm((prev) => ({
          ...prev,
          [fieldName]: input,
        }));
      }
    } else {
      setCollection((prev) => ({ ...prev, [fieldName]: text }));
    }
  };

  const handleSubmit = async () => {
    // to manufacturer
    // if manufacture already
    // send with this manufacturers id
    // else create the manufacturer
    // send it with the newly created manufacturers id

    // to collection
    if (Purpose === "edit") {
      // make api call to update car details
    } else {
      try {
        console.log("collection", collectionForm);
        const response = await api.post(
          "/spare_part_collection",
          collectionForm,
        );
        const response_: Collection = response.data;
        setCollection(response_);
        router.push("/(tabs)/(spare_parts)/collections");
      } catch (error) {
        alert(`failed to save this record :::: ${error}`);
      }
    }
  };

  const handleSearch = () => {
    alert(`search key: ${searchItem}`);
  };
  const setExisting = (status: boolean) => {
    setExistingModal(status);
  };
  const setAddNew = (status: boolean) => {
    setAddNewModal(status);
  };

  const lookUpManufacturer = async (manufacturer: string) => {
    try {
      const response = await api.post(`/manufacturer/${manufacturer}/`);
    } catch (error) {
      alert(`error : ${error}`);
    }
  };

  const {
    sectionContainer,
    fieldContainer,
    largeSectionContainer,
    smallFieldContainer,
    fieldText,
    textInput,
    sectionRow,
    formButton,
    submitButton,
    submitButtonText,
    normalButton,
    normalButtonText,
    existingOverlay,
    selectExestingContainer,
    closeButtonContainer,
    closeButton,
    searchInputContainer,
    searchInput,
    focusedSearchInput,
    searchButton,
    existingListContainer,
    existingListItem,
    addNewContainer,
  } = styles;

  const renderItem = ({ item }: { item: any }) => {
    return (
      <Pressable
        onPress={() => handleOnchange(item.name, "manufacturer_name")}
        style={existingListItem}
      >
        <Text>{item.name}</Text>
      </Pressable>
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.subContainer}>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <View style={sectionRow}>
            <Text style={fieldText}>Manufacturer</Text>
            {addNewModal ? (
              <Pressable onPress={() => setAddNew(false)} style={closeButton}>
                <Feather name="x" size={18} color={"#2B3856"} />
              </Pressable>
            ) : (
              ""
            )}
          </View>
          {addNewModal ? (
            <View style={sectionRow}>
              <TextInput
                style={textInput}
                value={collection?.manufacturer?.name}
                // multiline={true}
                // numberOfLines={5}
                onChangeText={(text) => handleOnchange(text, "manufacturer")}
                placeholder="manufacturer name_"
              />
            </View>
          ) : (
            <View style={sectionRow}>
              <TouchableOpacity
                onPress={() => setExisting(true)}
                style={[formButton, normalButton]}
              >
                <Feather name="search" size={17} color={"#2B3856"} />
                <Text style={normalButtonText}>Existing</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setAddNew(true)}
                style={[formButton, normalButton]}
              >
                <Feather name="plus" size={17} color={"#2B3856"} />
                <Text style={normalButtonText}>Add New</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>SparePart</Text>
          <TextInput
            style={textInput}
            value={collection?.name}
            // multiline={true}
            // numberOfLines={5}
            onChangeText={(text) => handleOnchange(text, "name")}
            placeholder="spare part name"
          />
        </View>
      </View>
      <View style={[sectionContainer, largeSectionContainer]}>
        <View style={[fieldContainer, smallFieldContainer]}>
          <Text style={fieldText}>Quantity</Text>
          <TextInput
            value={collection.quantity?.toString()}
            onChangeText={(text) => handleOnchange(text, "quantity")}
            placeholder="quantity"
            style={textInput}
          />
        </View>
        <View style={[fieldContainer, smallFieldContainer]}>
          <Text style={fieldText}>Total Value</Text>
          <TextInput
            value={collection.total_value?.toString()}
            onChangeText={(text) => handleOnchange(text, "total_value")}
            placeholder="total value"
            style={textInput}
          />
        </View>
      </View>

      <TouchableOpacity
        onPress={() => handleSubmit()}
        style={[formButton, submitButton]}
      >
        <Text style={submitButtonText}>
          {Purpose === "edit" ? "Update" : "Add Car"}
        </Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={existingModal}
        onRequestClose={() => setExisting(false)}
      >
        <View style={existingOverlay}>
          <View style={closeButtonContainer}>
            <Pressable onPress={() => setExisting(false)} style={closeButton}>
              <Feather name="x" size={18} color={"#2B3856"} />
            </Pressable>
          </View>

          <View style={selectExestingContainer}>
            <View style={searchInputContainer}>
              <TextInput
                value={searchItem}
                style={[
                  searchInput,
                  searchInputOnFocus
                    ? focusedSearchInput
                    : { borderColor: "gray" },
                ]}
                onChangeText={(text) => {
                  setSearchItem(text);
                }}
                onFocus={() => {
                  setSearchInputOnFocus(true);
                  console.log("carsDrawer: search input focused");
                }}
                onBlur={() => {
                  setSearchInputOnFocus(false);
                  console.log("carsDrawer: search input blurred");
                }}
                placeholder="search"
                onEndEditing={() => {
                  lookUpManufacturer(searchItem);
                }}
              />
              <TouchableOpacity
                onPress={() => lookUpManufacturer(searchItem)}
                style={searchButton}
              >
                <Feather name="search" size={18} color="#2B3856" />
              </TouchableOpacity>
            </View>
            <View style={existingListContainer}>
              <FlatList
                data={existingManufacturers}
                renderItem={renderItem}
                keyExtractor={(item) =>
                  item.id?.toString() || String(Math.random())
                }
              />
            </View>
          </View>
        </View>
      </Modal>
      {/* <Modal
        animationType="fade"
        transparent={true}
        visible={addNewModal}
        onRequestClose={() => setAddNew(false)}
      >
        <View style={existingOverlay}>
          <View style={closeButtonContainer}>
            <Pressable onPress={() => setAddNew(false)} style={closeButton}>
              <Feather name="x" size={18} color={"#2B3856"} />
            </Pressable>
          </View>
          <View style={fieldContainer}>
            <Text style={fieldText}>Name</Text>
            <TextInput
              style={textInput}
              value={collection?.name}
              // multiline={true}
              // numberOfLines={5}
              onChangeText={(text) => handleOnchange(text, "name")}
              placeholder="name"
            />
          </View>
        </View>
      </Modal> */}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    rowGap: 10,
    width: 400,
    backgroundColor: "transparent",
  },

  sectionContainer: {
    flex: 0.37,
    flexDirection: "column",
    justifyContent: "space-evenly",
    rowGap: 5,
    width: "100%",
    height: "auto",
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
    borderRadius: 15,
  },

  submitButton: {
    width: "auto",
    paddingVertical: 5,
    paddingHorizontal: 30,
    backgroundColor: "black",
    marginTop: 5,
    marginBottom: 15,
  },

  submitButtonText: {
    color: "white",
    fontSize: 13,
    marginBottom: 2,
  },

  normalButton: {
    width: "40%",
    height: "100%",
    paddingVertical: 5,
    paddingHorizontal: 5,
    backgroundColor: "#E4E6EB",
    borderColor: "#2B3856",
  },

  normalButtonText: {
    color: "#2B3856",
    fontSize: 13,
    fontWeight: 400,
    marginBottom: 2,
  },

  existingOverlay: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    backgroundColor: "#eceff5",
  },

  selectExestingContainer: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    width: 450,
    height: 500,
    marginTop: 50,
    backgroundColor: "white",
    borderRadius: 10,
  },
  addNewContainer: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    width: 450,
    height: 500,
    marginTop: 50,
    backgroundColor: "white",
    borderRadius: 10,
  },

  closeButtonContainer: {
    alignItems: "flex-end",
    position: "relative",
    width: "98%",
    height: "auto",
    marginTop: 5,
    backgroundColor: "transparent",
  },
  closeButton: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    width: "auto",
    height: "auto",
    paddingHorizontal: 7,
    paddingVertical: 3,
    marginLeft: 10,
    backgroundColor: "transprent",
    borderRadius: 10,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 5,
    width: "90%",
    height: 40,
    padding: 5,
    marginTop: 10,
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
  },

  searchInput: {
    flex: 1,
    height: 25,
    fontSize: 15,
    color: "#2B3856",
    backgroundColor: "transparent",
    borderColor: "#c6c8cc",
    borderWidth: 0,
    borderBottomWidth: 1,
    marginLeft: 10,
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
  },

  focusedSearchInput: {
    borderColor: "#2B3856",
    borderWidth: 2,
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    paddingHorizontal: 6,
  },

  searchButton: {
    flex: 0.1,
    alignItems: "center",
    justifyContent: "center",
    height: 25,
    backgroundColor: "transparent",
    padding: 2,
    borderRadius: 40,
  },

  existingListContainer: {
    flex: 1,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    rowGap: 5,
    width: "100%",
    // backgroundColor: "green",
  },
  existingListItem: {
    alignItems: "center",
    justifyContent: "flex-start",
    columnGap: 5,
    width: "100%",
    height: 20,
    marginVertical: 2,
  },
  existingListItemText: {
    width: "auto",
    height: "auto",
    color: "#2B3856",
  },
});

export default CollectionForm;
