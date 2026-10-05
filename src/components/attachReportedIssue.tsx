import { Modal, View } from "react-native";
import DropDownList from "./dropDownList";

const AttachReportedIssue = () => {
  return (
    <View>
      <Modal visible={true} animationType="slide">
        <DropDownList title="Cars" onSelectItem={(value) => {}} style={[]} />
      </Modal>
    </View>
  );
};
