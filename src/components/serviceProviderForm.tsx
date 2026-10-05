import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";
import { FormTextInput as TextInput } from "./formTextInput";

type ProviderForm = {
  provider_type?: string;
  name?: string;
  email?: string;
  contact1?: string;
  contact2?: string;
  notes?: string;
};

const ServiceProviderForm = ({
  Id,
  Purpose,
}: {
  Id: number;
  Purpose: string;
}) => {
  const [formData, setFormData] = useState<ProviderForm>({
    provider_type: "",
    name: "",
    email: "",
    contact1: "",
    contact2: "",
    notes: "",
  });
  const [isLoading, setIsLoading] = useState(Id ? true : false);

  useEffect(() => {}, [Id, Purpose]);

  const handleOnchange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const providerOptions = [
    { label: "In-House", value: "In-House" },
    { label: "Out-Scourced", value: "Out-Scourced" },
  ];

  const handleSubmit = async () => {
    alert(`Submitting form with data: ${JSON.stringify(formData)}`);
    try {
      if (Id >= 0) {
        await api.patch(`/provider/${Id}/`, formData);
        alert("Service Provider updated successfully!");
      } else {
        await api.post("/provider/", formData);
        alert("Service Provider created successfully!");
      }
    } catch (error) {
      alert(`Error submitting tire data: ${error}`);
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

  if (isLoading) {
    return (
      <View
        style={[
          subContainer,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Text style={fieldText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={subContainer}>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Name</Text>
          <TextInput
            style={textInput}
            value={formData?.name}
            onChangeText={(text) => handleOnchange("name", text)}
            placeholder="name of the service provider"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Provider Type</Text>
          <DropDownList
            title="Status"
            items={providerOptions}
            selectedValue={formData?.provider_type}
            onSelectItem={(value) => handleOnchange("provider_type", value)}
            style={[textInput, { width: "auto", minHeight: 30, zIndex: 20 }]}
          />
        </View>
      </View>
      <View style={[fieldContainer, { width: "95%" }]}>
        <Text style={fieldText}>Email</Text>
        <TextInput
          style={textInput}
          value={formData?.email}
          onChangeText={(text) => handleOnchange("email", text)}
          placeholder=""
        />
      </View>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Phone 1</Text>
          <TextInput
            style={textInput}
            value={formData?.contact1}
            onChangeText={(text) => handleOnchange("contact1", text)}
            placeholder=""
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Phone 2</Text>
          <TextInput
            style={textInput}
            value={formData?.contact2}
            onChangeText={(text) => handleOnchange("contact2", text)}
            placeholder=""
          />
        </View>
      </View>
      <View style={[sectionContainer, { justifyContent: "space-between" }]}>
        <Text style={fieldText}>Notes</Text>
        <TextInput
          style={[textInput, { height: "auto", marginBottom: 2 }]}
          value={formData?.notes}
          multiline={true}
          numberOfLines={8}
          onChangeText={(text) => handleOnchange("notes", text)}
          placeholder=""
          keyboardType="numeric"
        />
      </View>

      <TouchableOpacity style={formButton} onPress={handleSubmit}>
        <Text style={{ color: "white", fontSize: 15 }}>Submit</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 15,
    width: "100%",
    maxWidth: 700,
    marginTop: 15,
    marginBottom: 25,
    paddingVertical: 10,
    paddingHorizontal: 0,
    backgroundColor: "transparent",
  },

  sectionContainer: {
    flexDirection: "column",
    justifyContent: "space-evenly",
    rowGap: 10,
    columnGap: 2,
    width: "95%",
    minHeight: 200,
    maxHeight: 500,
    paddingHorizontal: 5,
    paddingVertical: 10,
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
    minHeight: 68,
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
    height: 36,
    color: "#3d474eff",
    fontSize: 13,
    padding: 5,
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

export default ServiceProviderForm;
