import { View, Text, Image, Linking, Share } from "react-native";
import React, { useContext, useEffect, useState } from 'react'
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { warnMsg } from "../../components/ReusableFunctions";
import { EssentialValues } from "@/app/_layout";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import axios from "axios";
import { styles } from "../../app/TablePageStyle";
import Loader from "./Loader";

export default function TripCard({ booking, allotments, handleAllotment, handleTripDocs, handleTripDetails, handleCompleteTrip, takePhotoAndUpload, isUploadImg }) {
    const API_BASEURL = process.env.EXPO_PUBLIC_API_BASEURL;
    const { data } = useContext(EssentialValues);
    const { account } = data;
    const { _id } = booking;
    const [completedTripData, setCompletedTripData] = useState({});
    const [isWorkingApi, setIsWorkingApi] = useState(false);

    const dayMonthFormatter = new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
    });

    // Get the time in 12-hour format with AM/PM (e.g., "9:00AM")
    const timeFormatter = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });

    function makeCallToDriver(bookingId) {
        const isAlloted = allotments.find((allot) => allot.bookingId === bookingId);
        if (isAlloted) {
            return Linking.openURL(`tel:+91${isAlloted.driver.contact}`)
        } else {
            return warnMsg("call")
        }
    }

    function shareData(bookingId) {
        const isAlloted = allotments.find((allot) => allot.bookingId === bookingId);
        if (isAlloted) {
            const { name, contact } = isAlloted.driver;
            return Share.share({
                message: `DriverName: ${name}\nDriverContact: ${contact}\nVehicleName: ${isAlloted.vehicle.name}\nVehicleNumber: ${isAlloted.vehicle.vehicleNo}`
            })
        } else {
            return warnMsg("share");
        }
    }

    async function fetchTripCompletedData() {
        try {
            setIsWorkingApi(true);
            const res = await axios.get(`${API_BASEURL}/api/trip-complete/${_id}`, {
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
        if (_id) {
            fetchTripCompletedData()
        }
    }, [_id])

    return (
        <View style={[styles.bookingItem, booking.tripCompleted && styles.disabled]}>
            {/* Header Section */}
            <View style={styles.bookingDetails}>
                <View style={styles.vehicleType}>
                    <FontAwesome6 name="car" size={20} color="#006A67" />
                    <Text style={styles.tripText}>{booking?.vehicleType?.name}</Text>
                </View>
                <View
                    style={[
                        styles.tripType,
                        {
                            backgroundColor:
                                booking.tripType === "one-way" ? "#FAB12F" : "#8ABFA3",
                        },
                    ]}
                >
                    <Text style={styles.tripText}>{booking?.tripType}</Text>
                </View>
            </View>

            <View style={styles.horizontalLine} />

            {/* Pickup and Drop Details */}
            <View style={styles.bookingDetails}>
                <View>
                    <View style={styles.vehicleType}>
                        <FontAwesome6
                            name="location-dot"
                            size={20}
                            color="gray"
                            style={{ padding: 2 }}
                        />
                        <Text style={styles.pickupNdDropText}>
                            Pickup at {"\n"}
                            <Text style={styles.placeText}>
                                {booking.pickupLocation.charAt(0).toUpperCase() +
                                    booking.pickupLocation.slice(1)}
                            </Text>
                        </Text>
                    </View>
                    <View style={styles.addSpaceLine}>
                        <View style={styles.verticalLine} />
                    </View>
                    <View style={styles.vehicleType}>
                        <FontAwesome6
                            name="location-arrow"
                            size={20}
                            color="gray"
                            style={{ padding: 2 }}
                        />
                        <Text style={styles.pickupNdDropText}>
                            Destination {"\n"}
                            <Text style={styles.placeText}>
                                {booking.destination.charAt(0).toUpperCase() +
                                    booking.destination.slice(1)}
                            </Text>
                        </Text>
                    </View>
                </View>

                <View style={styles.bookingDetails}>
                    <Image
                        style={{ width: 25, height: 25 }}
                        source={require("../../assets/images/zigzag.png")}
                    />
                    <Text style={styles.placeText}>{booking.kmAllowed} KM</Text>
                </View>
            </View>

            {/* Pickup Date and Extra Charge */}
            <View style={styles.bookingDetails}>
                <View
                    style={[styles.tripInfo, booking.tripCompleted && styles.btnDisabled]}
                >
                    <Text style={styles.tripInfoTxt}>Pickup Date</Text>
                    <Text style={{ fontWeight: "500", color: "white" }}>
                        {dayMonthFormatter.format(new Date(booking.pickupDateTime))} {" "}
                        {timeFormatter.format(new Date(booking.pickupDateTime))}
                    </Text>
                </View>
                <View
                    style={[styles.tripInfo, booking.tripCompleted && styles.btnDisabled]}
                >
                    <Text style={styles.tripInfoTxt}>Extras</Text>
                    <Text style={{ fontWeight: "500", color: "white" }}>
                        ₹{booking?.extraKmCharge}/Km
                    </Text>
                </View>
            </View>

            <View
                style={[
                    styles.horizontalLine,
                    {
                        borderStyle: "dashed",
                        borderColor: "#E4E0E1",
                        borderBottomWidth: 2,
                    },
                ]}
            />

            {/* Bottom Section */}
            <View style={styles.bookingDetails}>
                <View>
                    <Text style={[styles.pickupNdDropText, { paddingVertical: 2 }]}>Remaining Price</Text>
                    <Text style={{ fontWeight: "bold" }}>
                        ₹ {booking.totalPayment - booking.advancePayment}
                    </Text>
                    <Text style={[styles.pickupNdDropText, { fontSize: 13 }]}>
                        {booking.isIncludesTollAndParking === "Yes"
                            ? "Toll Parking Includes"
                            : "Toll Parking Extra"}
                    </Text>

                    {/* Action Icons */}
                    <View style={[styles.bookingDetails, { justifyContent: "start", gap: 10 }]}>
                        {["1", "2", "6"].includes(account) && (
                            <View
                                style={[styles.iconBg, booking.tripCompleted && styles.btnDisabled]}
                                onStartShouldSetResponder={() => handleAllotment(booking)}
                            >
                                <Text>
                                    <Ionicons name="calendar" size={20} color="black" />
                                </Text>
                            </View>
                        )}

                        {["1", "2", "3", "6"].includes(account) && (
                            <>
                                <View
                                    style={[styles.iconBg, booking.tripCompleted && styles.btnDisabled]}
                                    onStartShouldSetResponder={() => makeCallToDriver(booking._id)}
                                >
                                    <Text>
                                        <FontAwesome6 name="phone" size={20} color="#000" />
                                    </Text>
                                </View>
                                <View
                                    style={[styles.iconBg, booking.tripCompleted && styles.btnDisabled]}
                                    onStartShouldSetResponder={() => shareData(booking._id)}
                                >
                                    <Text>
                                        <FontAwesome6 name="share" size={20} color="#000" />
                                    </Text>
                                </View>
                            </>
                        )}

                        {account === "4" && (
                            <>
                                <View
                                    style={[styles.iconBg, completedTripData.startingKm && styles.btnDisabled]}
                                    onStartShouldSetResponder={() => completedTripData.startingKm || isUploadImg.start ? null : takePhotoAndUpload(booking._id, "start")}>
                                    <Text style={styles.iconTxt}>{isUploadImg.start ? <Loader color="black" size="sm" /> : "Start"}</Text>
                                </View>
                                <View
                                    style={[styles.iconBg, (!completedTripData.startingKm || completedTripData.closingKm) && styles.btnDisabled]}
                                    onStartShouldSetResponder={() => completedTripData.closingKm || !completedTripData.startingKm || isUploadImg.close ? null : takePhotoAndUpload(booking._id, "close")}
                                >
                                    <Text style={styles.iconTxt}>{isUploadImg.close ? <Loader color="black" size="sm" /> : "End"}</Text>
                                </View>
                            </>
                        )}

                        {["1", "2", "3", "4"].includes(account) && (
                            <>
                                <View
                                    style={[styles.iconBg, booking.tripCompleted && styles.btnDisabled]}
                                    onStartShouldSetResponder={() => handleTripDetails(booking)}
                                >
                                    <Text style={styles.iconTxt}>
                                        <MaterialCommunityIcons name="clipboard-text-search" size={20} color="black" />
                                    </Text>
                                </View>
                                <View
                                    style={[styles.iconBg, booking.tripCompleted && styles.btnDisabled]}
                                    onStartShouldSetResponder={() => handleTripDocs(booking)}
                                >
                                    <Text>
                                        <MaterialCommunityIcons name="file-document" size={20} color="black" />
                                    </Text>
                                </View>
                            </>
                        )}

                        {["1", "2", "5"].includes(account) && (
                            <View
                                style={[styles.iconBg, booking.tripCompleted && styles.btnDisabled]}
                                onStartShouldSetResponder={() => handleCompleteTrip(booking)}
                            >
                                <Text>
                                    <MaterialIcons name="verified" size={20} color="black" />
                                </Text>
                            </View>
                        )}

                    </View>
                    <View style={[styles.bookingDetails, { justifyContent: "flex-start", gap: 10 }]}>
                        {completedTripData.startingKm && ["1", "2", "4"].includes(account) && (
                            <View style={styles.kmCard}>
                                <Text style={styles.kmLabel}>Starting KM</Text>
                                <Text style={styles.kmValue}>{completedTripData.startingKm}</Text>
                            </View>
                        )}

                        {completedTripData.closingKm && ["1", "2", "4"].includes(account) && (
                            <View style={styles.kmCard}>
                                <Text style={styles.kmLabel}>Closing KM</Text>
                                <Text style={styles.kmValue}>{completedTripData.closingKm}</Text>
                            </View>
                        )}
                    </View>

                    {["1", "2", "4"].includes(account) && (
                        <View style={[styles.iconBg, { backgroundColor: "#FFD65A", flexWrap: "wrap" }]}>
                            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                                <Text>
                                    <FontAwesome6 name="circle-exclamation" color="#000" /> Place to Visit:
                                </Text>
                                {booking.placesToVisit.map((place) => (
                                    <Text key={place}>{place}, </Text>
                                ))}
                            </View>

                            <View style={{ flexDirection: "row", alignItems: "center" }}>
                                <Text>
                                    <MaterialIcons name="speaker-notes" color="black" /> Notes:
                                </Text>
                                <Text>{booking.notes}</Text>
                            </View>
                        </View>
                    )}

                </View>
            </View>
        </View >
    );
}

// async function updateTripCompletedData(type) {
//     try {
//         setIsWorkingApi(true);
//         const res = await axios.put(`${API_BASEURL}/api/trip-complete/${completedTripData._id}`, completedTripData, {
//             headers: {
//                 Authorization: token || ""
//             }
//         })
//         console.log(res.data.message);
//         handleAddKm(type);
//     } catch (error) {
//         console.log("erorr in update complete trip", error.response.data.error);
//     } finally {
//         setIsWorkingApi(false);
//     }
// }