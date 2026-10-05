import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";

import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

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
  weight_unit: string;
  carrying_capacity?: number;
  towing_capacity?: number;
  id?: number;
  created_at?: string;
};

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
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
  id?: number;
  created_at?: string;
};

type CarImage = {
  car_details_id?: number;
  url?: string;
  content_type?: string;
  size?: number;
  car_details: CarDetails;
  id?: number;
  created_at?: string;
};

type image = {
  url: string;
  content_type: string;
  size: number;
  id: number;
  created_at: string;
};

type imageBatch = {
  car_details_id?: number;
  user_id?: number;
  user?: User;
  created_by?: User;
  car_details?: CarDetails;
  images: image[];
  id?: number;
  created_at?: string;
};

const CarImages = ({ Id }: { Id: number }) => {
  const [carDetails, setCarDetails] = useState<CarDetails | null>(null);
  const [carImageList, setCarImageList] = useState<imageBatch[]>([]);
  const [viewBatch, setViewBatch] = useState<imageBatch | null>(null);
  const [viewImageCurrentImage, setViewImageCurrentImage] = useState<number>(0);
  const [addImageModal, setAddImageModal] = useState<boolean>(false);

  const [selectedImages, setSelectedImages] = useState<any[]>([]);
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [imageBlobs, setImageBlobs] = useState<any[]>([]);
  const [realImages, setRealImages] = useState<any[]>([]);

  const viewImageScroll = useRef<FlatList>(null);
  const uriPath = "http://localhost:8000";

  const viewImageScrollLeft = () => {
    const imageCount = viewBatch?.images?.length ?? 0;

    if (imageCount === 0) return;

    const nextIndex = Math.max(0, viewImageCurrentImage - 1);
    const offset = nextIndex * 90;

    viewImageScroll.current?.scrollToOffset({
      animated: true,
      offset,
    });

    setViewImageCurrentImage(nextIndex);
  };

  const viewImageScrollRight = () => {
    const imageCount = viewBatch?.images?.length ?? 0;

    if (imageCount === 0) return;

    if (viewImageCurrentImage >= imageCount - 1) {
      alert("you've reached the end of your list");
      return;
    }

    const nextIndex = viewImageCurrentImage + 1;
    const offset = nextIndex * 90;

    viewImageScroll.current?.scrollToOffset({
      animated: true,
      offset,
    });

    setViewImageCurrentImage(nextIndex);
  };

  useEffect(() => {
    const getCarDetails = async (id: number) => {
      try {
        const response = await api.get(`/car_details/this_car/${id}/`);
        setCarDetails(response.data);
      } catch (error) {
        console.error("Error fetching car details:", error);
        alert(`Error fetching car details: ${error}`);
      }
    };

    const getCarImages = async (id: number) => {
      try {
        const response = await api.get(
          `/car_details/car_image_library/details_id/`,
          {
            params: { details_id: id },
          },
        );

        const batches = response.data || [];
        setCarImageList(batches);
        setViewBatch(batches[0] || null);

        if (batches.length > 0) {
          setViewImageCurrentImage(0);
        }
      } catch (error) {
        alert(`Failed to get images: ${error}`);
      }
    };

    getCarDetails(Id);
    getCarImages(Id);
  }, [Id]);

  useEffect(() => {
    const getImageBlobs = async () => {
      const blobs: Blob[] = [];
      const realImagesData: Response[] = [];

      for (const image of imageUris) {
        try {
          const response = await fetch(image);
          const blob = await response.blob();
          blobs.push(blob);
          realImagesData.push(response);
        } catch (error) {
          console.error("Failed to fetch image blob:", error);
        }
      }

      setImageBlobs(blobs);
      setRealImages(realImagesData);
    };

    if (imageUris.length > 0) {
      getImageBlobs();
    }
  }, [imageUris]);

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      alert("Permission to access image files denied");
      return;
    }

    const feedback = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      aspect: [4, 3],
      quality: 0.7,
      allowsMultipleSelection: true,
      selectionLimit: 5,
    });

    if (!feedback.canceled && feedback.assets?.length > 0) {
      const uris = feedback.assets.map((asset) => asset.uri).filter(Boolean);
      setSelectedImages(feedback.assets);
      setImageUris(uris);
    }
  };

  const renderImageList = ({ item, index }: { item: image; index: number }) => {
    const isCurrent = index === viewImageCurrentImage;
    const fullUrl = `${uriPath}${item?.url}`;

    return (
      <Pressable
        style={[
          styles.imageBatchListItem,
          isCurrent && styles.imageBatchListItemActive,
        ]}
      >
        {item?.url ? (
          <Image
            source={{ uri: fullUrl }}
            style={styles.thumbImage}
            resizeMode="cover"
          />
        ) : (
          <Text style={styles.emptyThumbText}>No Image</Text>
        )}
      </Pressable>
    );
  };

  const submitImages = async () => {
    if (!selectedImages.length) return;

    const formData = new FormData();

    for (const image of selectedImages) {
      if (Platform.OS === "web") {
        const response = await fetch(image.uri);
        const blob = await response.blob();

        const file = new File(
          [blob],
          image.fileName ?? `photo-${Date.now()}.jpg`,
          { type: image.mimeType ?? "image/jpeg" },
        );

        formData.append("image_files", file);
      } else {
        formData.append("image_files", {
          uri: image.uri,
          name: image.fileName ?? `photo-${Date.now()}.jpg`,
          type: image.mimeType ?? "image/jpeg",
        } as any);
      }
    }

    try {
      const response = await api.post(
        `/car_details/upload_images/${Id}`,
        formData,
      );

      if (response.data) {
        const updated = response.data;

        setImageUris([]);
        setSelectedImages([]);
        setAddImageModal(false);

        const refreshed = await api.get(
          `/car_details/car_image_library/details_id/`,
          { params: { details_id: Id } },
        );

        const batches = refreshed.data || [];
        setCarImageList(batches);
        setViewBatch(batches[0] || null);
      }
    } catch (error) {
      alert(`error uploading car images: ${error}`);
    }
  };

  const currentMainImage =
    viewBatch?.images?.[viewImageCurrentImage]?.url || null;

  return (
    <View style={styles.container}>
      <View style={styles.viewerCard}>
        <View style={styles.viewerHeader}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Date</Text>
            <Text style={styles.metaValue}>
              {viewBatch?.created_at?.split("T")[0] || "N/A"}
            </Text>
          </View>

          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Uploaded By</Text>
            <Text style={styles.metaValue}>
              {viewBatch?.created_by?.email || "N/A"}
            </Text>
          </View>
        </View>

        <View style={styles.previewBox}>
          {currentMainImage ? (
            <Image
              source={{ uri: `${uriPath}${currentMainImage}` }}
              style={styles.mainImage}
              resizeMode="cover"
            />
          ) : (
            <Image
              source={require("C:/Users/DELL/AEVehicleTrackingUI/src/assets/toyotaHilux.jpeg")}
              style={styles.mainImage}
              resizeMode="cover"
            />
          )}
        </View>

        <View style={styles.viewerFooter}>
          <View style={styles.galleryStrip}>
            <FlatList
              data={viewBatch?.images || []}
              ref={viewImageScroll}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={renderImageList}
              keyExtractor={(item, index) =>
                item?.id?.toString() || index.toString()
              }
              contentContainerStyle={styles.galleryListContent}
              style={styles.galleryList}
            />
          </View>

          <View style={styles.viewerControls}>
            <TouchableOpacity
              onPress={viewImageScrollLeft}
              style={styles.controlButton}
            >
              <Feather name="chevron-left" size={22} color="#2B3856" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setAddImageModal(true)}
              style={styles.controlButton}
            >
              <Feather name="plus" size={22} color="#2B3856" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={viewImageScrollRight}
              style={styles.controlButton}
            >
              <Feather name="chevron-right" size={22} color="#2B3856" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.libraryCard}>
        <Text style={styles.libraryTitle}>Image Library</Text>

        <ScrollView
          style={styles.libraryScroll}
          contentContainerStyle={styles.libraryScrollContent}
          showsVerticalScrollIndicator={false}
        >
          {carImageList.map((batch) => (
            <Pressable
              key={batch?.id}
              style={[
                styles.imageBatchContainer,
                batch.id === viewBatch?.id && styles.imageBatchContainerActive,
              ]}
              onPress={() => {
                setViewBatch(batch);
                setViewImageCurrentImage(0);
              }}
            >
              <View style={styles.batchMetaRow}>
                <Text style={styles.batchMeta}>
                  Date: {batch?.created_at?.split("T")[0] || "N/A"}
                </Text>
                <Text style={styles.batchMeta}>
                  By: {batch?.created_by?.email || "N/A"}
                </Text>
              </View>

              <View style={styles.batchPreviewRow}>
                {(batch.images || []).slice(0, 4).map((image, idx) => (
                  <View key={image?.id || idx} style={styles.batchThumbBox}>
                    <Image
                      source={{ uri: `${uriPath}${image.url}` }}
                      style={styles.batchThumb}
                      resizeMode="cover"
                    />
                  </View>
                ))}
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={addImageModal}
        onRequestClose={() => setAddImageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Images</Text>

              <Pressable
                onPress={() => setAddImageModal(false)}
                style={styles.closeButton}
              >
                <Feather name="x" size={18} color="#2B3856" />
              </Pressable>
            </View>

            <View style={styles.modalContent}>
              {imageUris.length > 0 ? (
                <>
                  <View style={styles.selectedImagesWrap}>
                    {imageUris.map((image, index) => (
                      <View
                        key={`${image}-${index}`}
                        style={styles.selectedImageBox}
                      >
                        <Image
                          source={{ uri: image }}
                          style={styles.selectedImage}
                          resizeMode="cover"
                        />
                      </View>
                    ))}
                  </View>

                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={submitImages}
                  >
                    <Text style={styles.submitButtonText}>Upload Images</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  onPress={pickImage}
                  style={styles.pickImageBox}
                >
                  <Feather name="image" size={32} color="#2B3856" />
                  <Text style={styles.pickImageText}>Choose Images</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    gap: 16,
    width: "90%",
    padding: 16,
    backgroundColor: "#f4f7fb",
  },

  viewerCard: {
    flex: 1.2,
    minWidth: 320,
    backgroundColor: "#ffffff",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#edf2f7",
    padding: 12,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  viewerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 10,
  },

  metaItem: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },

  metaLabel: {
    color: "#64748b",
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 2,
  },

  metaValue: {
    color: "#0f172a",
    fontSize: 12.5,
    fontWeight: "600",
  },

  previewBox: {
    width: "100%",
    height: 350,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#e2e8f0",
  },

  mainImage: {
    width: "100%",
    height: "100%",
  },

  viewerFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 12,
  },

  galleryStrip: {
    flex: 1,
    height: 70,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    overflow: "hidden",
  },

  galleryList: {
    flex: 1,
  },

  galleryListContent: {
    padding: 6,
    gap: 8,
  },

  imageBatchListItem: {
    width: 82,
    height: 58,
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
  },

  imageBatchListItemActive: {
    borderWidth: 2,
    borderColor: "#2B3856",
  },

  thumbImage: {
    width: "100%",
    height: "100%",
  },

  emptyThumbText: {
    fontSize: 10,
    color: "#64748b",
    textAlign: "center",
  },

  viewerControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  controlButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },

  libraryCard: {
    flex: 0.8,
    minWidth: 280,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#edf2f7",
    padding: 12,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  libraryTitle: {
    color: "#14213d",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },

  libraryScroll: {
    flex: 1,
  },

  libraryScrollContent: {
    gap: 12,
    paddingBottom: 8,
  },

  imageBatchContainer: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    padding: 10,
  },

  imageBatchContainerActive: {
    backgroundColor: "#eaf0f7",
    borderColor: "#b8c7d9",
  },

  batchMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 8,
  },

  batchMeta: {
    color: "#475569",
    fontSize: 11.5,
    fontWeight: "600",
  },

  batchPreviewRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },

  batchThumbBox: {
    width: 72,
    height: 72,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#e2e8f0",
  },

  batchThumb: {
    width: "100%",
    height: "100%",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.35)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  modalCard: {
    width: "70%",
    maxWidth: 700,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#edf2f7",
  },

  modalTitle: {
    color: "#14213d",
    fontSize: 18,
    fontWeight: "700",
  },

  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },

  modalContent: {
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 220,
  },

  selectedImagesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    width: "100%",
    marginBottom: 16,
  },

  selectedImageBox: {
    width: 150,
    height: 120,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#e2e8f0",
  },

  selectedImage: {
    width: "100%",
    height: "100%",
  },

  submitButton: {
    backgroundColor: "#0f172a",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },

  submitButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },

  pickImageBox: {
    width: 220,
    height: 160,
    borderRadius: 16,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#dfe7f2",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  pickImageText: {
    color: "#2B3856",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default CarImages;
