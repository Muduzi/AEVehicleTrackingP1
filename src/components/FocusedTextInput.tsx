import { useState } from "react";
import { StyleProp, TextInput, TextInputProps, TextStyle } from "react-native";

type FocusedTextInputProps = TextInputProps & {
  focusStyle?: StyleProp<TextStyle>;
};

const defaultFocusStyle: StyleProp<TextStyle> = {
  borderColor: "#f8fafc",
  borderWidth: 0,
  backgroundColor: "#ffffff",
};

const FocusedTextInput = ({
  style,
  focusStyle,
  onFocus,
  onBlur,
  ...props
}: FocusedTextInputProps) => {
  const [focused, setFocused] = useState(false);

  const handleFocus = (event: any) => {
    setFocused(true);
    onFocus?.(event);
  };

  const handleBlur = (event: any) => {
    setFocused(false);
    onBlur?.(event);
  };

  return (
    <TextInput
      {...props}
      style={[style, focused && (focusStyle || defaultFocusStyle)]}
      onFocus={handleFocus}
      onBlur={handleBlur}
    />
  );
};

export default FocusedTextInput;
