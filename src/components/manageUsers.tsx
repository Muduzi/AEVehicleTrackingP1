import { Feather } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { TextInput } from "react-native-gesture-handler";
import api from "./api";

const diemensions = Dimensions.get("screen");
const screenWidth = diemensions.width;
const screenHeight = diemensions.height;

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  created_at?: string;
};

type PermissionGroup = {
  group?: string;
  users?: User[];
  permissions?: Permission[];
  id?: number;
  created_at?: string;
};

type Permission = {
  permission?: string;
  permission_groups?: PermissionGroup[];
  id?: number;
  created_at?: string;
};

type PermissionResponse = {
  permission?: string;
  id?: number;
  created_at?: string;
};

type UserResponse = {
  user_name?: string;
  email?: string;
  is_active: true;
  id?: number;
  permission_group: {
    group?: string;
    users?: [User];
    permissions?: [PermissionResponse];
    id?: number;
    created_at?: string;
  };
  created_at?: string;
};

const ManageUsers = () => {
  const [loading, setLoading] = useState(false);
  const [isAssigningUsers, setIsAssigningUsers] = useState(false);
  const [isAssigningPermissions, setIsAssigningPermissions] = useState(false);
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [permissionGroups, setPermissionGroups] = useState<PermissionGroup[]>(
    [],
  );
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [selectedPermissionGroup, setSelectedPermissionGroup] =
    useState<PermissionGroup | null>(permissionGroups[0] || null);
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);
  const [selectedNewPermissions, setSelectedNewPermissions] = useState<
    number[]
  >([]);
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [selectedNewUsers, setSelectedNewUsers] = useState<number[]>([]);
  const [allUsers, setAllUsers] = useState<UserResponse[] | null>(null);
  const [existingGroupModal, setExistingGroupModal] = useState<boolean>(false);
  const [permissionModal, setPermissionModal] = useState<boolean>(false);
  const [createGroupMOdal, setCreateGroupModal] = useState<boolean>(false);
  const [permissionGroupValue, setPermissionGroupValue] = useState({
    group: "",
  });

  const {
    subContainer,
    projectListContainer,
    projectsList,
    projectsListItem,
    projectsListItemTitle,
    projectsListItemTitleText,
    projectsListItemOverview,
    projectsListItemOverviewItem,
    projectsListItemOverviewItemContent,
    projectsListItemOverviewItemContentText,
    projectsListItemOverviewItemLabel,
    projectsListItemOverviewItemLabelText,
    project,
    table,
    headerRow,
    headerCell,
    wideHeaderCell,
    thinHeaderCell,
    listStyle,
    itemRow,
    itemCell,
    wideItemCell,
    thinItemCell,
  } = styles;

  const selectAllPermissions = () => {
    const permissionIds = allPermissions
      .map((permission) => permission.id)
      .filter((id): id is number => id !== undefined);
    const allPermissionsSelected = permissionIds.every((id) =>
      selectedNewPermissions.includes(id),
    );

    if (allPermissionsSelected) {
      setSelectedNewPermissions([]);
    } else {
      setSelectedNewPermissions(permissionIds);
    }
  };

  const assignUser = async () => {
    if (isAssigningUsers || selectedNewUsers.length === 0) {
      return;
    }

    setIsAssigningUsers(true);
    try {
      for (let x of selectedNewUsers) {
        try {
          const response = await api.patch(`users/${x}/`, {
            permission_group_id: selectedPermissionGroup?.id,
          });
          alert(`${response.data?.user_name} added successfully`);
        } catch (error) {
          alert(
            `failed to add ${allUsers?.find((user) => Number(user?.id) === Number(x))?.user_name} to the group, error: ${error}`,
          );
        }
      }
    } finally {
      setIsAssigningUsers(false);
      setExistingGroupModal(false);
      setSelectedNewUsers([]);
    }
  };

  const assignPermission = async () => {
    if (
      isAssigningPermissions ||
      !selectedPermissionGroup?.id ||
      selectedNewPermissions.length === 0
    ) {
      return;
    }

    const formData = {
      group_id: selectedPermissionGroup.id,
      permission_ids: selectedNewPermissions,
    };

    setIsAssigningPermissions(true);
    try {
      const response = await api.patch(
        `/management/add_permission_to_group`,
        formData,
      );

      const updatedGroup = response.data as PermissionGroup;
      setPermissionGroups((prev) =>
        prev.map((group) =>
          group.id === updatedGroup.id ? updatedGroup : group,
        ),
      );
      setSelectedPermissionGroup(updatedGroup);
      setSelectedNewPermissions([]);
      setPermissionModal(false);
      alert(`permissions added successfully to group: ${updatedGroup.group}`);
    } catch (error) {
      alert(`failed to add permissions: ${error}`);
    } finally {
      setIsAssigningPermissions(false);
    }
  };

  const removePermissions = async () => {
    try {
      const response = await api.patch(
        `/management/remove_permission_from_group?group_id=${selectedPermissionGroup?.id}`,
        selectedPermissions,
      );
      const updatedGroup = response.data as PermissionGroup;
      setPermissionGroups((prev) =>
        prev.map((group) =>
          group.id === updatedGroup?.id ? updatedGroup : group,
        ),
      );
      setSelectedPermissions([]);
    } catch (error) {
      alert(`failed to remove permissions: ${error}`);
    }
  };

  useEffect(() => {
    const getAllUsers = async () => {
      try {
        const response = await api.get("/users/users");
        setAllUsers(response.data);
      } catch (error) {
        alert(`failed to fetch users: ${error}`);
      }
    };

    getAllUsers();
  }, []);

  useEffect(() => {
    const getAllPermissions = async () => {
      try {
        const response = await api.get(`/management/get_permissions`);
        setAllPermissions(response.data);
      } catch (error) {
        alert(`failed to fetch permissions: ${error}`);
      }
    };
    getAllPermissions();
  }, []);

  useEffect(() => {
    const getPermissionGroups = async () => {
      try {
        setLoading(true);
        setLoadingData(true);
        const response = await api.get("/management/get_permission_groups");
        const groups = Array.isArray(response.data) ? response.data : [];
        setPermissionGroups(groups);

        if (groups.length > 0) {
          setSelectedPermissionGroup(groups[0]);
        } else {
          setSelectedPermissionGroup(null);
        }
      } catch (error) {
        console.log(`failed to load permission groups: ${error}`);
      } finally {
        setLoading(false);
        setLoadingData(false);
      }
    };

    getPermissionGroups();
  }, []);

  useEffect(() => {
    setSelectedPermissions([]);
    setSelectedUsers([]);
  }, [selectedPermissionGroup?.id]);

  const createPermissionGroup = async () => {
    if (isCreatingGroup || !permissionGroupValue.group.trim()) {
      return;
    }

    setIsCreatingGroup(true);
    try {
      await api.post(
        `/management/create_permission_group`,
        permissionGroupValue,
      );
      setPermissionGroupValue({ group: "" });
      setCreateGroupModal(false);

      const response = await api.get("/management/get_permission_groups");
      const groups = Array.isArray(response.data) ? response.data : [];
      setPermissionGroups(groups);
    } catch (error) {
      alert(`failed to create Permission Group: ${error}`);
    } finally {
      setIsCreatingGroup(false);
    }
  };

  const handleUserLongPress = (userId: number) => {
    if (selectedUsers.length <= 0) {
      setSelectedUsers((prev) => [...prev, userId]);
    }
  };

  const lastClickUser = useRef<number>(0);
  const lastClickUserId = useRef<number>(0);
  const DOUBLE_PRESS_DELAY = 300;

  const handleUserPress = (userId: number) => {
    const now = Date.now();
    if (
      lastClickUserId.current === userId &&
      now - lastClickUser.current < DOUBLE_PRESS_DELAY
    ) {
      setSelectedUsers((prev) =>
        prev.includes(userId)
          ? prev.filter((id) => id !== userId)
          : [...prev, userId],
      );
    }
    lastClickUser.current = now;
    lastClickUserId.current = userId;
  };

  const handlePermissionLongPress = (permissionId: number) => {
    if (selectedPermissions.length <= 0) {
      setSelectedPermissions((prev) => [...prev, permissionId]);
    }
  };

  const lastClickPermission = useRef<number>(0);
  const lastClickPermissionId = useRef<number>(0);

  const handlePermissionPress = (permissionId: number) => {
    const now = Date.now();
    if (
      lastClickPermissionId.current === permissionId &&
      now - lastClickPermission.current < DOUBLE_PRESS_DELAY
    ) {
      setSelectedPermissions((prev) =>
        prev.includes(permissionId)
          ? prev.filter((id) => id !== permissionId)
          : [...prev, permissionId],
      );
    }
    lastClickPermission.current = now;
    lastClickPermissionId.current = permissionId;
  };

  const renderPermissionGroupList = ({ item }: { item: PermissionGroup }) => {
    const isSelected = selectedPermissionGroup?.id === item.id;

    return (
      <TouchableOpacity
        style={[
          projectsListItem,
          isSelected && {
            backgroundColor: "#F4F8FF",
            borderColor: "#B9C8DD",
            shadowColor: "#9AA9BE",
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.08,
            shadowRadius: 6,
            elevation: 2,
          },
        ]}
        onPress={() => setSelectedPermissionGroup(item)}
      >
        <View style={projectsListItemTitle}>
          <Text
            style={[
              projectsListItemTitleText,
              isSelected && { color: "#29406D" },
            ]}
          >
            {item?.group}
          </Text>
        </View>

        <View style={projectsListItemOverview}>
          <View style={projectsListItemOverviewItem}>
            <View style={projectsListItemOverviewItemContent}>
              <Feather name="unlock" size={13} color="#64748B" />
              <Text style={projectsListItemOverviewItemLabelText}>
                Permissions
              </Text>
            </View>
            <View style={projectsListItemOverviewItemLabel}>
              <Text style={projectsListItemOverviewItemContentText}>
                {item?.permissions?.length || 0}
              </Text>
            </View>
          </View>

          <View style={projectsListItemOverviewItem}>
            <View style={projectsListItemOverviewItemContent}>
              <Feather name="users" size={13} color="#64748B" />
              <Text style={projectsListItemOverviewItemLabelText}>Users</Text>
            </View>
            <View style={projectsListItemOverviewItemLabel}>
              <Text style={projectsListItemOverviewItemContentText}>
                {item?.users?.length || 0}
              </Text>
            </View>
          </View>

          <View
            style={[
              projectsListItemOverviewItem,
              {
                flex: 0.18,
                minWidth: 52,
                justifyContent: "center",
                alignItems: "center",
              },
            ]}
          >
            <Feather name="chevron-right" size={14} color="#64748B" />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderGroupusers = (item: User) => {
    const userId = Number(item?.id);
    const isChecked = selectedUsers.includes(userId);
    const getStatusColor = (status: boolean | undefined) => {
      return status ? "#E8F7EE" : "#FDECEC";
    };

    const getStatusTextColor = (status: boolean | undefined) => {
      return status ? "#15803D" : "#B91C1C";
    };

    return (
      <TouchableOpacity
        onLongPress={() => handleUserLongPress(Number(item?.id))}
        onPress={() => handleUserPress(Number(item?.id))}
        style={itemRow}
      >
        <View
          style={[
            wideItemCell,
            {
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-start",
              columnGap: 8,
            },
          ]}
        >
          {selectedUsers.length > 0 ? (
            <Pressable
              style={{ width: "auto" }}
              onPress={() => {
                setSelectedUsers((prev) =>
                  prev.includes(userId)
                    ? prev.filter((id) => id !== userId)
                    : [...prev, userId],
                );
              }}
            >
              {isChecked ? (
                <Feather name="check-square" size={16} color={"#2B3856"} />
              ) : (
                <Feather name="square" size={16} color={"#2B3856"} />
              )}
            </Pressable>
          ) : null}

          <Text style={itemCell}>{item.user_name || "N/A"}</Text>
        </View>

        <View style={[wideItemCell, { justifyContent: "center" }]}>
          <Text style={itemCell}>{item.email || "N/A"}</Text>
        </View>

        <View style={[thinItemCell, { justifyContent: "center" }]}>
          <View
            style={{
              backgroundColor: getStatusColor(item.is_active),
              borderWidth: 1,
              borderColor: getStatusTextColor(item.is_active),
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 999,
              alignSelf: "flex-start",
            }}
          >
            <Text
              style={{
                color: getStatusTextColor(item.is_active),
                fontSize: 10.5,
                fontWeight: "700",
              }}
            >
              {item.is_active ? "Active" : "Inactive"}
            </Text>
          </View>
        </View>

        <View style={[thinItemCell, { justifyContent: "center" }]}>
          <Text style={itemCell}>-</Text>
        </View>

        <View
          style={[
            {
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              columnGap: 15,
              width: 40,
              marginRight: 15,
            },
          ]}
        />
      </TouchableOpacity>
    );
  };

  const renderGroupPermissions = (item: Permission) => {
    const permissionId = Number(item?.id);
    const isChecked = selectedPermissions.includes(permissionId);

    return (
      <TouchableOpacity
        onLongPress={() => handlePermissionLongPress(permissionId)}
        onPress={() => handlePermissionPress(permissionId)}
        style={itemRow}
      >
        {selectedPermissions.length > 0 ? (
          <Pressable
            style={{ width: "auto", marginRight: 8 }}
            onPress={() => {
              setSelectedPermissions((prev) =>
                prev.includes(permissionId)
                  ? prev.filter((id) => id !== permissionId)
                  : [...prev, permissionId],
              );
            }}
          >
            {isChecked ? (
              <Feather name="check-square" size={16} color={"#2B3856"} />
            ) : (
              <Feather name="square" size={16} color={"#2B3856"} />
            )}
          </Pressable>
        ) : null}

        <View style={{ width: "100%" }}>
          <Text style={itemCell}>{item.permission || "N/A"}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const handleSelectNewUser = (id: number) => {
    setSelectedNewUsers((prev) =>
      prev.includes(id)
        ? prev.filter((userId) => userId !== id)
        : [...prev, id],
    );
  };

  const renderUser = (item: User) => {
    const isChecked = selectedNewUsers.includes(Number(item?.id));
    return (
      <Pressable
        onPress={() => handleSelectNewUser(Number(item?.id))}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-start",
          columnGap: 8,
          width: "100%",
          height: 34,
          paddingHorizontal: 10,
          backgroundColor: isChecked ? "#F3F8FF" : "transparent",
          borderRadius: 10,
        }}
      >
        {isChecked ? (
          <Feather name="check-square" size={14} color={"#2B3856"} />
        ) : (
          <Feather name="square" size={14} color={"#2B3856"} />
        )}
        <Text style={{ fontSize: 13.5, color: "#334155" }}>
          {item?.user_name}
        </Text>
      </Pressable>
    );
  };

  const handleSelectNewPermission = (id: number) => {
    setSelectedNewPermissions((prev) =>
      prev.includes(id)
        ? prev.filter((permissionId) => permissionId !== id)
        : [...prev, id],
    );
  };

  const renderPermission = (item: Permission) => {
    const isChecked = selectedNewPermissions.includes(Number(item?.id));
    return (
      <Pressable
        onPress={() => handleSelectNewPermission(Number(item?.id))}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-start",
          columnGap: 8,
          width: "100%",
          height: 34,
          paddingHorizontal: 10,
          backgroundColor: isChecked ? "#F3F8FF" : "transparent",
          borderRadius: 10,
        }}
      >
        {isChecked ? (
          <Feather name="check-square" size={14} color={"#2B3856"} />
        ) : (
          <Feather name="square" size={14} color={"#2B3856"} />
        )}
        <Text style={{ fontSize: 13.5, color: "#334155" }}>
          {item?.permission}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={subContainer}>
      {loading ? (
        <View
          style={[
            projectsList,
            { justifyContent: "center", alignItems: "center" },
          ]}
        >
          <Text style={{ fontSize: 16, color: "#64748B", fontWeight: "600" }}>
            Loading permission groups...
          </Text>
        </View>
      ) : (
        <View style={[projectListContainer]}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              paddingHorizontal: 8,
              paddingVertical: 10,
            }}
          >
            <Text style={{ fontSize: 17, fontWeight: "700", color: "#2B3856" }}>
              User Groups
            </Text>

            <TouchableOpacity
              onPress={() => setCreateGroupModal(true)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingHorizontal: 10,
                paddingVertical: 6,
                backgroundColor: "#F4F7FB",
                borderWidth: 1,
                borderColor: "#DEE7F0",
                borderRadius: 10,
              }}
            >
              <Feather name="plus" size={14} color={"#2B3856"} />
              <Text
                style={{
                  color: "#2B3856",
                  fontSize: 12.5,
                  fontWeight: "600",
                }}
              >
                Create
              </Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={permissionGroups}
            renderItem={renderPermissionGroupList}
            keyExtractor={(item, index) =>
              item?.id?.toString() || index.toString()
            }
            style={{ flex: 1, width: "100%" }}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={projectsList}
          />
        </View>
      )}

      <View style={project}>
        <View style={table}>
          <View style={headerRow}>
            <View style={[wideHeaderCell]}>
              <Text style={headerCell}>Username</Text>
            </View>
            <View style={[wideHeaderCell]}>
              <Text style={headerCell}>Email</Text>
            </View>
            <View style={[thinHeaderCell]}>
              <Text style={headerCell}>Status</Text>
            </View>
            <View style={[thinHeaderCell]}>
              <Text style={headerCell}>Role</Text>
            </View>

            <View
              style={[
                {
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: 52,
                  marginRight: 6,
                },
              ]}
            >
              <TouchableOpacity onPress={() => setExistingGroupModal(true)}>
                <Feather name="plus" size={16} color="#2B3856" />
              </TouchableOpacity>

              {selectedUsers.length > 0 ? (
                <TouchableOpacity>
                  <Feather name="trash-2" size={16} color="#2B3856" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity>
                  <Feather name="trash" size={16} color="#2B3856" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {loadingData ? (
            <View style={itemRow}>
              <Text style={[itemCell, { textAlign: "center", flex: 1 }]}>
                Loading user data...
              </Text>
            </View>
          ) : permissionGroups && permissionGroups.length > 0 ? (
            <FlatList
              data={selectedPermissionGroup?.users || []}
              extraData={selectedUsers}
              renderItem={({ item }) => renderGroupusers(item)}
              keyExtractor={(item, index) =>
                item?.id?.toString() || index.toString()
              }
              scrollEnabled={true}
              nestedScrollEnabled={true}
              style={{ flex: 1, width: "100%" }}
              contentContainerStyle={listStyle}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={itemRow}>
              <Text style={[itemCell, { textAlign: "center", flex: 1 }]}>
                No users assigned to this permission group
              </Text>
            </View>
          )}
        </View>

        <View style={table}>
          <View style={headerRow}>
            <View style={[{ flex: 1 }]}>
              <Text style={headerCell}>Permission</Text>
            </View>

            <View
              style={[
                {
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: 52,
                  marginRight: 6,
                },
              ]}
            >
              <TouchableOpacity onPress={() => setPermissionModal(true)}>
                <Feather name="plus" size={16} color="#2B3856" />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => removePermissions()}>
                {selectedPermissions.length > 0 ? (
                  <Feather name="trash-2" size={16} color="#2B3856" />
                ) : (
                  <Feather name="trash" size={16} color="#2B3856" />
                )}
              </TouchableOpacity>
            </View>
          </View>

          <FlatList
            data={selectedPermissionGroup?.permissions || []}
            extraData={selectedPermissions}
            renderItem={({ item }) => renderGroupPermissions(item)}
            keyExtractor={(item, index) =>
              item?.id?.toString() || index.toString()
            }
            scrollEnabled={true}
            nestedScrollEnabled={true}
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={listStyle}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={existingGroupModal}
        onRequestClose={() => setExistingGroupModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.closeButtonContainer}>
            <Pressable
              onPress={() => setExistingGroupModal(false)}
              style={styles.closeButton}
            >
              <Feather name="x" size={18} color="#2B3856" />
            </Pressable>
          </View>

          <View
            style={[
              styles.createGroupContainer,
              {
                backgroundColor: "#F8FAFC",
                paddingHorizontal: 14,
                paddingBottom: 14,
              },
            ]}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                paddingVertical: 12,
              }}
            >
              <Text
                style={{ fontSize: 15, fontWeight: "700", color: "#2B3856" }}
              >
                Select Users
              </Text>

              <TouchableOpacity
                onPress={assignUser}
                disabled={isAssigningUsers}
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  backgroundColor: "#2B3856",
                  borderRadius: 10,
                }}
              >
                {isAssigningUsers ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text
                    style={{ fontSize: 13, fontWeight: "600", color: "white" }}
                  >
                    Add User{selectedNewUsers.length > 1 ? "s" : ""} (
                    {selectedNewUsers.length})
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            <FlatList
              data={allUsers || []}
              renderItem={({ item }) => renderUser(item)}
              keyExtractor={(item, index) =>
                item?.id?.toString() || index.toString()
              }
              style={{
                flex: 1,
                width: "100%",
                padding: 6,
                backgroundColor: "#FFFFFF",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: "#E2E8F0",
              }}
              contentContainerStyle={{ backgroundColor: "transparent" }}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={permissionModal}
        onRequestClose={() => setPermissionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.closeButtonContainer}>
            <Pressable
              onPress={() => setPermissionModal(false)}
              style={styles.closeButton}
            >
              <Feather name="x" size={18} color="#2B3856" />
            </Pressable>
          </View>

          <View
            style={[
              styles.createGroupContainer,
              {
                backgroundColor: "#F8FAFC",
                paddingHorizontal: 14,
                paddingBottom: 14,
              },
            ]}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                paddingVertical: 12,
              }}
            >
              <View>
                <Text
                  style={{ fontSize: 15, fontWeight: "700", color: "#2B3856" }}
                >
                  Select Permissions
                </Text>

                <TouchableOpacity
                  onPress={selectAllPermissions}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    columnGap: 6,
                    marginTop: 6,
                  }}
                >
                  {selectedNewPermissions.length === allPermissions.length ? (
                    <Feather name="check-square" size={15} color={"#2B3856"} />
                  ) : (
                    <Feather name="square" size={15} color={"#2B3856"} />
                  )}
                  <Text style={{ color: "#334155", fontSize: 12.5 }}>All</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={assignPermission}
                disabled={isAssigningPermissions}
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  backgroundColor: "#2B3856",
                  borderRadius: 10,
                }}
              >
                {isAssigningPermissions ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text
                    style={{ fontSize: 13, fontWeight: "600", color: "white" }}
                  >
                    Add Permission
                    {selectedNewPermissions.length > 1 ? "s" : ""} (
                    {selectedNewPermissions.length})
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            <FlatList
              data={allPermissions || []}
              renderItem={({ item }) => renderPermission(item)}
              keyExtractor={(item, index) =>
                item?.id?.toString() || index.toString()
              }
              style={{
                flex: 1,
                width: "100%",
                padding: 6,
                backgroundColor: "#FFFFFF",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: "#E2E8F0",
              }}
              contentContainerStyle={{ backgroundColor: "transparent" }}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={createGroupMOdal}
        onRequestClose={() => setCreateGroupModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.closeButtonContainer}>
            <Pressable
              onPress={() => setCreateGroupModal(false)}
              style={styles.closeButton}
            >
              <Feather name="x" size={18} color="#2B3856" />
            </Pressable>
          </View>

          <View style={styles.createGroupContainer}>
            <View style={styles.modalFieldContainer}>
              <Text
                style={{ color: "#2B3856", fontSize: 14, fontWeight: "600" }}
              >
                Permission Group
              </Text>
              <TextInput
                value={permissionGroupValue.group}
                onChangeText={(text) =>
                  setPermissionGroupValue({ group: text })
                }
                style={styles.modalTextInput}
              />
            </View>

            <View style={styles.modalActionsContainer}>
              <TouchableOpacity
                onPress={() => createPermissionGroup()}
                disabled={isCreatingGroup}
                style={[
                  styles.modalActionButton,
                  { backgroundColor: "#2B3856" },
                ]}
              >
                {isCreatingGroup ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text
                    style={[styles.modalActionButtonText, { color: "#FFFFFF" }]}
                  >
                    Save
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setCreateGroupModal(false)}
                style={[
                  styles.modalActionButton,
                  { backgroundColor: "#E4E6EB" },
                ]}
              >
                <Text
                  style={[styles.modalActionButtonText, { color: "#2B3856" }]}
                >
                  Cancel
                </Text>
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
    alignItems: "stretch",
    justifyContent: "space-between",
    width: screenWidth * 0.9,
    height: screenHeight * 0.88,
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 16,
  },

  projectListContainer: {
    flex: 0.42,
    minWidth: 260,
    maxWidth: 360,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#DEE7F0",
    borderRadius: 16,
    padding: 10,
  },

  projectsList: {
    paddingVertical: 4,
    gap: 8,
  },

  projectsListItem: {
    width: "100%",
    minHeight: 95,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#E5EBF2",
  },

  projectsListItemTitle: {
    width: "100%",
    marginBottom: 6,
  },

  projectsListItemTitleText: {
    color: "#2B3856",
    fontSize: 16,
    fontWeight: "700",
  },

  projectsListItemOverview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    width: "100%",
  },

  projectsListItemOverviewItem: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: "#F7FAFC",
    borderWidth: 1,
    borderColor: "#E9EEF4",
    alignItems: "center",
    justifyContent: "center",
  },

  projectsListItemOverviewItemContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  projectsListItemOverviewItemContentText: {
    color: "#2B3856",
    fontSize: 16,
    fontWeight: "700",
  },

  projectsListItemOverviewItemLabel: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },

  projectsListItemOverviewItemLabelText: {
    color: "#64748B",
    fontSize: 10.5,
    fontWeight: "500",
  },

  project: {
    flex: 1,
    minWidth: 420,
    height: "100%",
    gap: 10,
  },

  table: {
    flex: 1,
    width: "100%",
    backgroundColor: "#f8f9fa",
    padding: 6,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    minHeight: 32,
    backgroundColor: "#e7ebee",
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 6,
    marginBottom: 4,
  },

  headerCell: {
    textAlign: "left",
    color: "#2B3856",
    fontSize: 13,
    fontWeight: "500",
  },

  wideHeaderCell: {
    flex: 1.5,
  },

  thinHeaderCell: {
    flex: 0.8,
  },

  listStyle: {
    width: "100%",
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 42,
    width: "100%",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#edf1f2",
  },

  itemCell: {
    fontSize: 12.5,
    color: "#5f6368",
    textAlign: "left",
  },

  wideItemCell: {
    flex: 1.5,
    marginLeft: 4,
  },

  thinItemCell: {
    flex: 0.8,
    marginLeft: 4,
  },

  pressableTextStyle: {
    color: "#6F7678",
    fontSize: 12.5,
  },

  issuePressable: {
    flex: 0.8,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },
  statusPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },

  statusPillText: {
    fontSize: 10.5,
    fontWeight: "700",
    textAlign: "center",
  },

  moneyText: {
    fontWeight: "700",
    color: "#2B3856",
  },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3EAF1",
    borderRadius: 16,
  },

  emptyStateLarge: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3EAF1",
    borderRadius: 16,
  },

  emptyStateText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "600",
  },
  actionCell: {
    flex: 0.8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },

  actionButton: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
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
  modalOverlay: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    backgroundColor: "#eceff5",
  },
  createGroupContainer: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "90%",
    maxWidth: 450,
    maxHeight: "80%",
    marginTop: 50,
    padding: 20,
    backgroundColor: "white",
    borderRadius: 10,
  },
  modalFieldContainer: {
    width: "90%",
    marginTop: 10,
  },
  modalTextInput: {
    width: "100%",
    height: 36,
    marginTop: 8,
    paddingHorizontal: 10,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#d3dbe0",
    borderRadius: 8,
  },
  modalActionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "90%",
    marginTop: 25,
  },
  modalActionButton: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 100,
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: "#E4E6EB",
    borderRadius: 8,
  },
  modalActionButtonText: {
    color: "#2B3856",
    fontSize: 13,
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
});

export default ManageUsers;
