import * as Updates from 'expo-updates';
import * as Location from "expo-location";
import { useContext, useEffect, useState } from "react";
import { View, Text, StyleSheet, Alert, RefreshControl } from "react-native";
import axios from "axios";
import Toast from "react-native-toast-message";
import NoFound from "../../components/ui/NoFound";
import { EssentialValues } from "../_layout";
import TripCard from "../../components/ui/TripCard";
import { FlatList, GestureHandlerRootView } from "react-native-gesture-handler";
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Loader from "@/components/ui/Loader";
import Booking from "../../components/ui/Booking";
import Allotment from "../../components/ui/Allotment";
import TripCompleted from "../../components/ui/TripCompleted";
import TripDocForm from "../../components/ui/TripDocForm";
import TripDetails from "../../components/ui/TripDetails";
import InputModel from "../../components/InputModel";
import * as ImagePicker from 'expo-image-picker';
import { fetchUserAddress, imgUploadtoServer } from '../../components/ReusableFunctions';

export default function Home() {
    const API_BASEURL = process.env.EXPO_PUBLIC_API_BASEURL;
    const { data, changeBookings, updateBooking } = useContext(EssentialValues);
    const { account, token } = data;
    const [allotments, setAllotments] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [bookingId, setBookingId] = useState("");
    const [booking, setBooking] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [isViewBooking, setIsViewBooking] = useState(false);
    const [isViewAllotment, setIsViewAllotment] = useState(false);
    const [isViewTripDetails, setIsViewTripDetails] = useState(false);
    const [isViewTripDocs, setIsViewTripDocs] = useState(false);
    const [isViewTripComplete, setIsViewTripComplete] = useState(false);
    const [isWorkingApi, setIsWorkingApi] = useState(false);
    const [isUploadImg, setIsUploadImg] = useState({
        start: false,
        close: false
    })
    const [completedTripData, setCompletedTripData] = useState({});
    const [isAddKm, setIsAddKm] = useState({
        isAddStartingKm: false,
        isAddClosingKm: false
    });
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        try {
            await Updates.reloadAsync(); // Reloads the whole app
        } catch (e) {
            console.error('Failed to reload app', e);
            setRefreshing(false);
        }
    };

    async function fetchAllertedBooking() {
        try {
            const alts = await axios.get(`${API_BASEURL}/api/allotment`, {
                headers: { Authorization: token }
            });
            setAllotments(alts.data);
        } catch (error) {

            Toast.show({
                type: "error",
                text1: error.response.data.message
            })
        }
    }

    const getBookings = async () => {
        setIsLoading(true);
        try {
            const booking = await axios.get(`${API_BASEURL}/api/booking`, {
                headers: {
                    Authorization: `${token}` || ""
                }
            });

            const allBookings = booking.data.filter((data) => data.tripCompleted === false);

            setBookings(allBookings);
        } catch (error) {
            console.log("error in feth bookings", error.response.data.error);

            setErrorMsg(error?.response?.data?.error);
        } finally {

            setIsLoading(false);
        }
    };

    useEffect(() => {
        getBookings();
        fetchAllertedBooking();
    }, [changeBookings]);

    async function deleteBooking(booking) {
        try {
            await axios.delete(`${API_BASEURL}/api/booking/${booking._id}`, {
                headers: { Authorization: token }
            });
            Toast.show({ type: "success", text1: "Success", text2: "Booking deleted successfully" });
            updateBooking();
        } catch (error) {
            Toast.show({ type: "error", text1: "Failed", text2: error.response.data.error });
        }
    }

    function chooseBookingChange(booking) {
        Alert.alert('Delete Booking', 'Are you sure you want to delete this booking?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'OK', onPress: () => deleteBooking(booking) },
        ]);
    }

    async function deleteBooking(booking) {
        try {
            const deletedBooking = await axios.delete(`${API_BASEURL}/api/booking/${booking._id}`, {
                headers: { Authorization: token }
            });
            Toast.show({
                type: "success",
                text1: "success",
                text2: deletedBooking?.data?.message
            })
            updateBooking();

        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Failed",
                text2: error.response.data.error
            })
        }
    }

    function chooseBookingChange(booking) {
        Alert.alert('Delete Booking', 'Are you sure you want to delete This booking ?', [
            {
                text: 'Cancel',
                onPress: () => console.log('Cancel Pressed'),
                style: 'cancel',
            },
            { text: 'OK', onPress: () => deleteBooking(booking) },
        ]);
    }

    function onSwipe(type, booking) {
        if (type === "left" && ["1", "2"].includes(account)) {
            if (booking.tripCompleted === false) {
                chooseBookingChange(booking)
            } else {
                Toast.show({
                    type: "info",
                    text1: "warning",
                    text2: "You can't delete this booking, Because trip has been completed!"
                })
            }
        } else {
            handleAddBooking();
            setBookingId(booking._id);
        }
    }

    const renderLeftActions = () => (
        <View style={[styles.actionContainer, styles.leftAction]}>
            <Text style={styles.actionText}><FontAwesome6 name="pen" size={15} color="white" /></Text>
        </View>
    );

    const renderRightActions = () => (
        <View style={[styles.actionContainer, styles.rightAction]}>
            <Text style={styles.actionText}><FontAwesome6 name="trash" size={15} color="white" /></Text>
        </View>
    );
    function handleAddBooking() {
        setIsViewBooking(!isViewBooking)
    }

    function handleAllotment(value) {
        if (value) {
            setBooking(value)
        } else {
            setBooking({})
        }
        setIsViewAllotment(!isViewAllotment)
    }

    function handleTripDetails(value) {
        if (value) {
            setBooking(value)
        } else {
            setBooking({})
        }
        setIsViewTripDetails(!isViewTripDetails);
    }

    function handleTripDocs(value) {
        if (value) {
            setBooking(value)
        } else {
            setBooking({})
        }
        setIsViewTripDocs(!isViewTripDocs);
    }

    function handleCompleteTrip(value) {
        if (value) {
            setBooking(value)
        } else {
            setBooking({})
        }
        setIsViewTripComplete(!isViewTripComplete)
    }

    function handleAddKm(type, bookingID) {
        console.log("type", type);

        if (bookingID) {
            setBookingId(bookingID)
        } else {
            setBookingId("");
        }
        if (type === "start") {
            setIsAddKm((pre) => ({
                ...pre,
                isAddStartingKm: !pre.isAddStartingKm
            }))
        } else {
            setIsAddKm((pre) => ({
                ...pre,
                isAddClosingKm: !pre.isAddClosingKm
            }))
        }
    }

    function fillCompleteTrip(value, name) {
        setCompletedTripData((pre) => ({
            ...pre,
            [name]: value.trim()
        }))
    }
    // show loader while upload img and get user location
    function handleIsWorkingApi(type) {
        if (type === "start") {
            setIsUploadImg((pre) => ({
                ...pre,
                start: !pre.start
            }))
        } else {
            setIsUploadImg((pre) => ({
                ...pre,
                close: !pre.close
            }))
        }
    }

    // img upload for starting and closing km
    async function takePhotoAndUpload(id, type) {
        let isWorkingSet = false;

        try {
            handleIsWorkingApi(type);
            isWorkingSet = true;

            if (type === "close") {
                await fetchTripCompletedData(id);
            }

            // Open camera
            const { assets } = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                quality: 0.6,
                allowsMultipleSelection: false,
            });

            const photo = assets?.[0];
            if (!photo) {
                console.warn("No photo selected");
                return;
            }

            // Location fetching function
            const locationPromise = (async () => {
                try {
                    const { status } = await Location.requestForegroundPermissionsAsync();
                    if (status === "granted") {
                        return await fetchUserAddress();
                    } else {
                        console.warn("Location permission not granted");
                    }
                } catch (err) {
                    console.error("Location error:", err);
                }
                return "";
            })();

            // Parallel image upload + location
            const [address, uploaded] = await Promise.all([
                locationPromise,
                imgUploadtoServer(photo),
            ]);

            const filename = uploaded?.files?.[0]?.filename;
            if (!filename) {
                console.error("Upload failed or filename not found");
                return;
            }

            // Update trip data
            setCompletedTripData((prev) => ({
                ...prev,
                ...(type === "start"
                    ? { startingKmImg: filename, startedLocation: address }
                    : { closingKmImg: filename, closedLocation: address }),
            }));

            // Final processing
            handleAddKm(type, id);
        } catch (error) {
            console.error("Error during photo upload and processing:", error);
        } finally {
            if (isWorkingSet) {
                handleIsWorkingApi(type);
            }
        }
    }


    async function addTripCompletedData(type) {
        try {
            // uploaded img add in trip completed collection
            const res = await axios.post(`${API_BASEURL}/api/trip-complete/${bookingId}`, completedTripData, {
                headers: {
                    Authorization: token || ""
                }
            })
            Toast.show({
                type: "success",
                text1: "Success",
                text2: "Image uploaded successfully"
            })
            handleAddKm(type);
            setBookingId("");
        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Failed",
                text2: error.response.data.error
            })
        }
    }

    async function updateTripCompletedData() {
        try {
            setIsWorkingApi(true);
            const res = await axios.put(`${API_BASEURL}/api/trip-complete/${completedTripData._id}`, completedTripData, {
                headers: {
                    Authorization: token || ""
                }
            })
            Toast.show({
                type: "success",
                text1: "Success",
                text2: "Image uploaded successfully"
            })
            // when update completed trip, update to false
            setIsAddKm((pre) => ({
                ...pre,
                isAddClosingKm: false
            }))
            setIsViewTripDetails(false);
        } catch (error) {
            console.log("erorr in update complete trip", error.response.data.error);
        } finally {
            setIsWorkingApi(false);
        }
    }
    async function fetchTripCompletedData(id) {
        try {
            setIsWorkingApi(true);
            const res = await axios.get(`${API_BASEURL}/api/trip-complete/${id}`, {
                headers: { Authorization: data.token }
            })
            setCompletedTripData(res.data)
        } catch (error) {
            console.log(error);
            setCompletedTripData({});
        } finally {
            setIsWorkingApi(false)
        }
    }

    useEffect(() => {
        if (booking._id) {
            fetchTripCompletedData(booking._id)
        }
    }, [booking, isAddKm.isAddClosingKm, isAddKm.isAddStartingKm])

    if (isLoading) {
        return <Loader size="large" color="blue" />;
    }

    const renderBooking = ({ item: booking }) => (
        <TripCard
            booking={booking}
            account={account}
            allotments={allotments}
            handleAddKm={handleAddKm}
            handleAllotment={handleAllotment}
            handleTripDetails={handleTripDetails}
            handleTripDocs={handleTripDocs}
            handleCompleteTrip={handleCompleteTrip}
            takePhotoAndUpload={takePhotoAndUpload}
            isUploadImg={isUploadImg}
        />
    );
    console.log("complatedData", completedTripData);

    return (
        isViewAllotment ? <Allotment booking={booking} handleAllotment={handleAllotment} /> :
            isViewTripComplete ? <TripCompleted booking={booking} handleCompleteTrip={handleCompleteTrip} tripDetails={completedTripData} /> :
                isViewBooking ? <Booking handleAddBooking={handleAddBooking} bookingId={bookingId} /> :
                    isViewTripDocs ? <TripDocForm bookingId={booking._id} handleTripDocs={handleTripDocs} /> :
                        isViewTripDetails ? <TripDetails handleTripDetails={handleTripDetails} updateTripDetails={updateTripCompletedData} isWorkingApi={isWorkingApi} fillCompleteTrip={fillCompleteTrip} bookingData={booking} tripDetails={completedTripData} /> :
                            isAddKm.isAddStartingKm ? <InputModel
                                type="startingKm"
                                dataObj={completedTripData}
                                isView={isAddKm.isAddStartingKm}
                                changeData={fillCompleteTrip}
                                addData={addTripCompletedData}
                                handleAddKm={handleAddKm}
                            /> :
                                isAddKm.isAddClosingKm ? <InputModel
                                    type="closingKm"
                                    dataObj={completedTripData}
                                    isView={isAddKm.isAddClosingKm}
                                    changeData={fillCompleteTrip}
                                    addData={updateTripCompletedData}
                                    handleAddKm={handleAddKm}
                                /> :
                                    <View style={{ flex: 1 }}>
                                        <GestureHandlerRootView>
                                            <FlatList
                                                refreshControl={
                                                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                                                style={styles.container}
                                                showsVerticalScrollIndicator={false}
                                                data={bookings}
                                                keyExtractor={(item, index) => item._id || index.toString()}
                                                renderItem={renderBooking}
                                                ListEmptyComponent={<NoFound message="No bookings available." />}
                                            />
                                        </GestureHandlerRootView>
                                    </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        margin: 10,
        height: "fit-content"
    },
    actionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10
    }, leftAction: {
        backgroundColor: '#FCC737',
        height: "98%"
    },
    rightAction: {
        backgroundColor: '#F44336',
        height: "98%"
    },
    actionText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    }, floatingButton: {
        position: "absolute",
        bottom: 20,
        right: 20,
        backgroundColor: "#67AE6E",
        borderRadius: 30,
        width: 60,
        height: 60,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
        zIndex: 100,
    },
    noDataText: { marginTop: 20, textAlign: "center", fontSize: 16, color: "#888" }
});
