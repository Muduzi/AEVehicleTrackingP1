import api from "@/src/components/api";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface VehicleIssuesReportedScreenProps {
  carId?: number;
}

type Issue = {
  id?: number;
  issue?: string;
  description?: string;
  diagnosis?: string;
  solution?: string;
  score?: number;
  service?: {
    id?: number;
  } | null;
  created_at?: string;
  "Day to Close"?: string | number;
};

const VehicleIssuesReportedScreen = ({
  carId,
}: VehicleIssuesReportedScreenProps) => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const router = useRouter();

  const getCarsIssues = async (id?: number) => {
    if (!id) return;

    try {
      const response = await api.get(`/reported_issue/by_car/${id}`);
      const data = Array.isArray(response.data)
        ? response.data.map((item: Issue) => ({
            ...item,
            created_at: item.created_at ? item.created_at.split("T")[0] : "N/A",
          }))
        : [];

      setIssues(data);
    } catch (error) {
      console.error("Error fetching car issues:", error);
    }
  };

  useEffect(() => {
    getCarsIssues(carId);
  }, [carId]);

  const editIssue = (issueId?: number) => {
    if (!issueId) return;

    router.push({
      pathname: "/(tabs)/(fleet)/carDetailsScreens/issueReported/[id]",
      params: { id: issueId },
    });
  };

  const deleteIssue = async (issueId?: number) => {
    if (!issueId) return;

    try {
      await api.delete(`/reported_issue/${issueId}/`);
      getCarsIssues(carId);
    } catch (error) {
      console.error("Error deleting car issue:", error);
    }
  };

  const totalIssues = issues.length;
  const openIssues = issues.filter((issue) => !issue.service).length;
  const closedIssues = totalIssues - openIssues;

  const renderItem = ({ item }: { item: Issue }) => (
    <View style={styles.row}>
      <Text style={[styles.cell, styles.dateCell]}>
        {item.created_at || "N/A"}
      </Text>
      <Text style={[styles.cell, styles.issueCell]} numberOfLines={2}>
        {item.issue || "Issue"}
      </Text>
      <Text style={[styles.cell, styles.descriptionCell]} numberOfLines={2}>
        {item.description || "No description provided."}
      </Text>
      <Text style={[styles.cell, styles.actionCell]} numberOfLines={2}>
        {item.solution || "No action required"}
      </Text>
      <View style={[styles.cell, styles.statusCell]}>
        <View
          style={[
            styles.statusBadge,
            item.service ? styles.closedBadge : styles.openBadge,
          ]}
        >
          <Text style={styles.statusText}>
            {item.service ? "Closed" : "Open"}
          </Text>
        </View>
      </View>
      <Text style={[styles.cell, styles.scoreCell]}>{item.score ?? 0}</Text>
      <View style={[styles.cell, styles.actionActionCell]}>
        <TouchableOpacity
          onPress={() => editIssue(item.id)}
          style={styles.actionButton}
        >
          <Feather name="edit-2" size={15} color="#2B3856" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => deleteIssue(item.id)}
          style={styles.actionButton}
        >
          <Feather name="trash-2" size={15} color="#2B3856" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{totalIssues}</Text>
          <Text style={styles.summaryLabel}>Total</Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{openIssues}</Text>
          <Text style={styles.summaryLabel}>Open</Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{closedIssues}</Text>
          <Text style={styles.summaryLabel}>Closed</Text>
        </View>
      </View>

      <View style={styles.tableContainer}>
        <View style={styles.tableHeaderRow}>
          <Text style={[styles.headerCell, styles.dateCell]}>Date</Text>
          <Text style={[styles.headerCell, styles.issueCell]}>Issue</Text>
          <Text style={[styles.headerCell, styles.descriptionCell]}>
            Description
          </Text>
          <Text style={[styles.headerCell, styles.actionCell]}>Action</Text>
          <Text style={[styles.headerCell, styles.statusCell]}>Status</Text>
          <Text style={[styles.headerCell, styles.scoreCell]}>Score</Text>
          <Text style={[styles.headerCell, styles.actionActionCell]} />
        </View>

        <FlatList
          data={issues}
          keyExtractor={(item, index) =>
            item.id ? item.id.toString() : index.toString()
          }
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No vehicle issues reported yet.
            </Text>
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "90%",
    alignSelf: "center",
    paddingVertical: 16,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2B3856",
  },
  summaryLabel: {
    marginTop: 4,
    fontSize: 12,
    color: "#6B7280",
  },
  tableContainer: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    borderRadius: 16,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  tableHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E4E6EB",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 10,
    marginBottom: 8,
  },
  headerCell: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2B3856",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  cell: {
    fontSize: 11,
    color: "#4B5563",
    paddingRight: 8,
  },
  dateCell: {
    flex: 1,
  },
  issueCell: {
    flex: 1.4,
  },
  descriptionCell: {
    flex: 1.7,
  },
  actionCell: {
    flex: 1.4,
  },
  statusCell: {
    flex: 0.9,
    alignItems: "center",
  },
  scoreCell: {
    flex: 0.6,
    textAlign: "center",
  },
  actionActionCell: {
    flex: 0.8,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 6,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  openBadge: {
    backgroundColor: "#FEE2E2",
  },
  closedBadge: {
    backgroundColor: "#DCFCE7",
  },
  statusText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#2B3856",
  },
  actionButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {
    paddingBottom: 8,
  },
  emptyText: {
    textAlign: "center",
    color: "#6B7280",
    paddingVertical: 28,
    fontSize: 12,
  },
});

export default VehicleIssuesReportedScreen;
