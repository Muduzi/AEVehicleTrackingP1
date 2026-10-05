import { Picker } from "@react-native-picker/picker";
import { useEffect, useState } from "react";
import { View } from "react-native";

interface DropDownListProps {
  // Define any props if needed
  title?: string;
  items?: any[];
  style?: object;
  selectedValue?: any;
  onSelectItem?: (item: any) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}
const DropDownList = ({
  title,
  items = [],
  style,
  selectedValue,
  onSelectItem,
  onFocus,
  onBlur,
}: DropDownListProps) => {
  const [internalValue, setInternalValue] = useState<any>(selectedValue);

  // Sync internal value when selectedValue prop changes
  useEffect(() => {
    setInternalValue(selectedValue);
  }, [selectedValue]);

  return (
    <View style={{ width: "100%" }}>
      <Picker
        style={[styles.picker, style]}
        itemStyle={styles.pickerItem}
        dropdownIconColor="#687780"
        selectedValue={internalValue ?? ""}
        onFocus={onFocus}
        onBlur={onBlur}
        onValueChange={(item) => {
          setInternalValue(item);
          onSelectItem && onSelectItem(item);
        }}
      >
        {items.map((item, index) => (
          <Picker.Item
            key={item.value ?? index}
            label={item.label}
            value={item.value ?? ""}
            color="#35464f"
          />
        ))}
      </Picker>
    </View>
  );
};

const styles = {
  picker: {
    color: "#35464f",
    backgroundColor: "#ffffff",
    fontSize: 14,
  },
  pickerItem: {
    color: "#35464f",
    fontSize: 14,
  },
};

export default DropDownList;
