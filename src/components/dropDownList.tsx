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
}
const DropDownList = ({
  title,
  items = [],
  style,
  selectedValue,
  onSelectItem,
}: DropDownListProps) => {
  const [internalValue, setInternalValue] = useState<any>(selectedValue);

  // Sync internal value when selectedValue prop changes
  useEffect(() => {
    setInternalValue(selectedValue);
  }, [selectedValue]);

  return (
    <View>
      <Picker
        style={style}
        selectedValue={internalValue}
        onValueChange={(item) => {
          setInternalValue(item);
          onSelectItem && onSelectItem(item);
        }}
      >
        {items.map((item, index) => (
          <Picker.Item
            key={item.value ?? index}
            label={item.label}
            value={item.value}
          />
        ))}
      </Picker>
    </View>
  );
};
export default DropDownList;
