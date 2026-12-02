import Toast from "react-native-toast-message";
import * as Location from "expo-location";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASEURL = process.env.EXPO_PUBLIC_API_BASEURL;

// Helper to get token from AsyncStorage
async function getToken() {
    try {
        return (await AsyncStorage.getItem("token")) || "";
    } catch (error) {
        console.error("Failed to get token:", error);
        return "";
    }
}

function warnMsg(type) {
    let message = "";
    switch (type) {
        case "call":
            message = "You can't make a call until you allot the taxi for this trip";
            break;
        case "share":
            message = "You can't share details until you allot the taxi for this trip";
            break;
        case "complete":
            message = "You can't access the trip-completed form until you allot the taxi for this trip";
            break;
        case "starting km":
            message = "You have already uploaded the starting Km image";
            break;
        case "closing km":
            message = "You have already uploaded the closing Km image";
            break;
        default:
            message = "Invalid action type";
    }

    Toast.show({
        type: "error",
        text1: "Warning",
        text2: message,
    });
}

async function fetchUserAddress() {
    try {
        let locationData = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Best,
        });

        let reverseGeocodeResult = await Location.reverseGeocodeAsync(
            locationData.coords
        );
        return reverseGeocodeResult[0]?.formattedAddress || "Unknown location";
    } catch (error) {
        console.error("Location error:", error);
        return "Error fetching location";
    }
}

const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

async function fetchVehicle() {
    try {
        const token = await getToken();
        const vehicles = await axios.get(`${API_BASEURL}/api/vehicle`, {
            headers: { Authorization: token }
        });
        return vehicles.data;
    } catch (error) {
        Toast.show({
            type: "error",
            text1: error?.response?.data?.error || "Error fetching vehicles"
        });
    }
}

async function imgUploadtoServer(photo) {
    try {

        const photoUri = photo.uri;

        const data = new FormData();
        data.append('photo', {
            name: photo.fileName || `photo-${Date.now()}.jpg`,
            type: 'image/jpeg',
            uri: photoUri,
        });

        const response = await fetch(`${API_BASEURL}/api/upload`, {
            method: 'POST',
            body: data,
            headers: {
                Accept: 'application/json',
            },
        });

        if (!response.ok) {
            console.error('Upload failed with status:', response.status);
            return;
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.log("Error in uploading image:", error);
    }
}

export {
    warnMsg,
    fetchVehicle,
    formatDate,
    imgUploadtoServer,
    fetchUserAddress
};
