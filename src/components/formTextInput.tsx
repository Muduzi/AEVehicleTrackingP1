import { useState } from "react";
import {
    TextInput as NativeTextInput,
    StyleSheet,
    type TextInputProps,
} from "react-native";

export const FormTextInput = (props: TextInputProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <NativeTextInput
      {...props}
      onFocus={(event) => {
        setFocused(true);
        props.onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        props.onBlur?.(event);
      }}
      style={[styles.field, props.style, focused && styles.focusedField]}
    />
  );
};

export const formLabelStyle = {
  color: "#4a5a63",
  fontSize: 14,
  fontWeight: "600" as const,
};

export const formButtonStyle = {
  backgroundColor: "#4b5961",
  borderRadius: 8,
};

const styles = StyleSheet.create({
  field: {
    color: "#35464f",
    backgroundColor: "#ffffff",
    borderColor: "#d3dbe0",
    borderWidth: 1,
    borderRadius: 8,
  },
  focusedField: {
    borderColor: "#87969b",
  },
});
