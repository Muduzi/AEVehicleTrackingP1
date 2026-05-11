import api from "@/src/components/api";

const getCarDetails = async (id) => {
  try {
    const carDetails = await api.get(`/cars/${id}/`);
    return carDetails.data;
  } catch (error) {
    console.error("Error fetching car details:", error);
  }
};

export default getCarDetails;
