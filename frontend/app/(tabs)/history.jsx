import { useContext, useEffect, useState } from "react";
import { View, Text, Image, ScrollView, RefreshControl, TextInput, TouchableOpacity } from "react-native";
import axios from "axios";
import { styles } from "../TablePageStyle";
import * as Updates from "expo-updates";
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { EssentialValues } from "../_layout";
import * as Sharing from "expo-sharing";
import * as xlsx from "xlsx";
import * as FileSystem from "expo-file-system";
import Loader from "@/components/ui/Loader";
import { Button, Input } from "native-base";
import AntDesign from '@expo/vector-icons/AntDesign';
import DateTimePicker from 'react-native-ui-datepicker';
import { formatDate } from "../../components/ReusableFunctions";

export default function BookingHistory() {
    const API_BASEURL = process.env.EXPO_PUBLIC_API_BASEURL;
    const [bookings, setBookings] = useState([]);
    const [allotments, setAllotments] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const { data, changeBookings } = useContext(EssentialValues);
    const dayMonthFormatter = new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
    });
    const [showDateRange, setShowDateRange] = useState(false);
    const [dateRangeValue, setDateRangeValue] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        getBookings();
        setRefreshing(false);
    };

    const timeFormatter = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });

    function generateXlsxFile() {
        let wb = xlsx.utils.book_new();

        // Headers (shortened for Excel sheet)
        const headers = [
            "ID", "Contact", "Name", "Pickup", "Dest", "Type",
            "Email", "Officer", "Vehicle", "Visit", "Done",
            "KM", "Total", "Advance", "Allot.Officer", "Driver",
            "StartKM", "EndKM", "Received"
        ];

        const data = [
            headers,
            ...bookings.map((booking) => {
                const vehicle = booking?.allotment?.vehicle;
                return [
                    booking._id || "",
                    booking.customerContact || "",
                    booking.customerName || "",
                    booking.pickupLocation || "",
                    booking.destination || "",
                    booking.tripType || "",
                    booking.email || "",
                    booking.bookingOfficer?.name || "",
                    vehicle ? `${vehicle.name} ${vehicle.vehicleNo}` : "N/A",
                    Array.isArray(booking.placesToVisit) ? booking.placesToVisit.join(", ") : "",
                    booking.tripCompleted ? "Yes" : "No",
                    booking.totalKm || "",
                    booking.totalPayment || "",
                    booking.advancePayment || "",
                    booking.allotment?.allotmentOfficer?.name || "",
                    booking.allotment?.driver?.name || "",
                    booking.vehicleInTrip?.startingKm || "",
                    booking.vehicleInTrip?.closingKm || "",
                    booking.vehicleInTrip?.receivedAmount || ""
                ];
            })
        ];

        let ws = xlsx.utils.aoa_to_sheet(data);

        // Optional: Set column widths
        ws['!cols'] = headers.map(h => ({ wch: h.length + 5 }));

        xlsx.utils.book_append_sheet(wb, ws, "MyBookingSheet", true);
        const base64 = xlsx.write(wb, { type: "base64" });

        const fileName = FileSystem.documentDirectory + "MyExcelSheet.xlsx";
        FileSystem.writeAsStringAsync(fileName, base64, {
            encoding: FileSystem.EncodingType.Base64
        }).then(() => {
            Sharing.shareAsync(fileName);
        });
    }

    const getBookings = async () => {
        setIsLoading(true);
        try {
            const booking = await axios.get(`${API_BASEURL}/api/booking`, {
                params: {
                    dateRangeValue
                },
                headers: { Authorization: data.token }
            });
            const allBookings = booking.data.filter((data) => data.tripCompleted === true);
            setBookings(allBookings);
            setErrorMsg("");
        } catch (error) {
            console.log("error in fetch bookings", error.response.data.error);

            setErrorMsg(error?.response?.data?.error);
        } finally {
            setIsLoading(false);
        }
    };
    useEffect(() => {

        if ([0, 2].includes(dateRangeValue.length) && !dateRangeValue.includes(undefined)) {
            getBookings();
        }
        // fetchAllertedBooking();
    }, [changeBookings, dateRangeValue]);

    return (
        showDateRange ?
            <View style={{ flex: 3 }}>
                <Text style={{ textAlign: "right" }} onPress={() => setShowDateRange(!showDateRange)} ><AntDesign name="closecircle" size={24} color="green" /></Text>
                <DateTimePicker
                    mode="range"
                    startDate={dateRangeValue[0]}
                    endDate={dateRangeValue[1]}
                    onChange={({ startDate, endDate }) => setDateRangeValue([startDate, endDate])}
                    styles={{
                        time_label: {
                            fontFamily: "Poppins",
                            fontSize: 20,
                        },
                        year_label: { fontFamily: "Poppins" },
                        month_label: { fontFamily: "Poppins" },
                        header: { paddingHorizontal: 15 },
                        time_selected_indicator: {
                            backgroundColor: "#BBD8A3",
                            borderRadius: 10,
                        },
                        time_selector_label: { fontFamily: "Poppins" },
                        time_selector: {
                            backgroundColor: "#BBD8A3",
                            padding: 5,
                            paddingHorizontal: 10,
                            borderRadius: 10,
                        },
                        button_prev: {
                            backgroundColor: "#BBD8A3",
                            borderRadius: 10,
                            padding: 5,
                        },
                        button_next: {
                            backgroundColor: "#BBD8A3",
                            borderRadius: 10,
                            padding: 5,
                        },
                        month_selector: {
                            backgroundColor: "#BBD8A3",
                            borderRadius: 10,
                            padding: 5,
                            paddingHorizontal: 10,
                        },
                        month_selector_label: {
                            fontFamily: "Poppins",
                            fontSize: 15,
                        },
                        year_selector: {
                            backgroundColor: "#BBD8A3",
                            borderRadius: 10,
                            padding: 5,
                        },
                        year_selector_label: {
                            fontFamily: "Poppins",
                            paddingHorizontal: 10,
                            fontSize: 15,
                        },
                        day_cell: { borderRadius: 50 }, // Individual day cell style
                        day: {
                            borderRadius: 50,
                        }, // Day text style
                        day_label: { fontFamily: "Poppins" },
                        weekday_label: {
                            fontFamily: "Poppins",
                        },
                        selected: { backgroundColor: "green" }, // Style for selected date
                        selected_label: { color: "white" }, // Label style for selected date
                        range_fill: { backgroundColor: "#BBD8A3" },
                        today: { borderColor: "green", borderWidth: 2 }, // Border for today's date
                        disabled: { opacity: 0.3 }, // Disabled date style
                    }}
                />
                {/* <Text style={{ padding: 10, backgroundColor: "green", textAlign: "center", alignSelf:"center" }}>Ok</Text> */}
                <Button style={{ alignSelf: "center", backgroundColor: "green" }} onPress={() => setShowDateRange(!showDateRange)} >Select</Button>
            </View>
            :
            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
                <View style={{
                    flex: 1,
                    padding: 10,
                    alignItems: 'center',
                    marginBottom: 40
                }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10, paddingHorizontal: 10, marginVertical: 5 }}>
                        <Button onPress={generateXlsxFile} backgroundColor={"#0D4715"} style={{ borderRadius: 30, paddingHorizontal: 10 }} disabled={bookings.length ? false : true} >Generate File</Button>
                        <Button onPress={() => setShowDateRange(!showDateRange)} style={{ borderRadius: 30, paddingHorizontal: 10 }} backgroundColor={"#0D4715"}>Select Date Range</Button>
                    </View>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.textInput}
                            editable={false} // if it's read-only like a date picker
                            value={`${formatDate(dateRangeValue[0])}  ${formatDate(dateRangeValue[1])}`}
                            placeholder="Select date range"
                            placeholderTextColor={"gray"}
                        />
                        <TouchableOpacity onPress={() => setDateRangeValue([])} style={styles.icon}>
                            <AntDesign name="close" size={20} color="black" />
                        </TouchableOpacity>
                    </View>

                    {isLoading ? (
                        <Loader size="large" color="blue" />
                    ) : (
                        errorMsg || bookings.length === 0 ? (
                            <Text style={styles.noDataText}>{errorMsg || "No History of Bookings"}</Text>
                        ) : (
                            bookings.map((booking, index) => (
                                <View key={index} style={[styles.bookingItem, booking.tripCompleted ? styles.disabled : null]} >
                                    {/* header content */}
                                    <View style={styles.bookingDetails}>
                                        <View style={styles.vehicleType} >
                                            <FontAwesome6 name="car" size={15} color="#006A67" />
                                            <Text style={styles.tripText}>{booking?.vehicleType?.name}</Text>
                                        </View>
                                        <View style={[styles.tripType, booking.tripType === "one-way" ? { backgroundColor: "#FAB12F" } : { backgroundColor: "#8ABFA3" }]}>
                                            <Text style={styles.tripText}>{booking?.tripType}</Text>
                                        </View>
                                    </View>
                                    <View style={styles.horizontalLine} />
                                    {/* main contant */}
                                    <View style={styles.bookingDetails}>
                                        <View>
                                            <View style={styles.vehicleType}>
                                                <FontAwesome6 name="location-dot" size={15} color="gray" style={{ padding: 2 }} />
                                                <Text style={styles.pickupNdDropText}>Pickup at {"\n"}<Text style={styles.placeText}>{booking.pickupLocation.charAt(0).toUpperCase() + booking.pickupLocation.slice(1)}</Text></Text>
                                            </View>
                                            <View style={styles.addSpaceLine}>
                                                <View style={styles.verticalLine} />
                                            </View>
                                            <View style={styles.vehicleType}>
                                                <FontAwesome6 name="location-arrow" size={15} color="gray" style={{ padding: 2 }} />
                                                <Text style={styles.pickupNdDropText}>Destination {"\n"}<Text style={styles.placeText}>{booking.destination.charAt(0).toUpperCase() + booking.destination.slice(1)}</Text></Text>
                                            </View>
                                        </View>
                                        <View style={styles.bookingDetails}>
                                            <Image style={{ width: 25, height: 25 }} source={require("../../assets/images/zigzag.png")} />
                                            <Text style={styles.placeText}>{booking.kmAllowed} KM</Text>
                                        </View>
                                    </View>
                                    <View style={styles.bookingDetails}>
                                        <View style={[styles.tripInfo, booking.tripCompleted ? styles.btnDisabled : null]}>
                                            <Text style={styles.tripInfoTxt} >Pickup Date</Text>
                                            <Text style={{ fontWeight: 500, color: "white" }}>{dayMonthFormatter.format(new Date(`${booking.pickupDateTime}`)) + " " + timeFormatter.format(new Date(`${booking.pickupDateTime}`))}</Text>
                                        </View>
                                        <View style={[styles.tripInfo, booking.tripCompleted ? styles.btnDisabled : null]}>
                                            <Text style={styles.tripInfoTxt}>Extras</Text>
                                            <Text style={{ fontWeight: 500, color: "white" }}>₹{booking?.extraKmCharge}/Km</Text>
                                        </View>
                                    </View>
                                    <View style={[styles.horizontalLine, { borderStyle: "dashed", borderColor: "#E4E0E1", borderBottomWidth: 2 }]} />
                                    <View style={styles.bookingDetails}>
                                        <View>
                                            <Text style={[styles.pickupNdDropText, { paddingVertical: 2 }]}>Remaining Price</Text>
                                            <Text style={{ fontWeight: "bold" }}>₹{" " + booking.totalPayment - booking.advancePayment}</Text>
                                            <Text style={[styles.pickupNdDropText, { fontSize: 13 }]}>Toll Permit Extra</Text>
                                        </View>
                                    </View>
                                </View>
                            ))
                        )
                    )}
                </View>
            </ScrollView>
    );
}

{/* <View style={[styles.bookingDetails, { justifyContent: "start", gap: 10 }]}>
    <View style={[styles.iconBg, booking.tripCompleted ? styles.btnDisabled : null]} onStartShouldSetResponder={() => (account === "1" || account === "3") && navigation.navigate("allotment", { id: booking._id })} title="Alloment">
        <Image style={{ width: 18, height: 18 }} source={require("../../assets/images/booking.png")} />
    </View>
    <View style={[styles.iconBg, booking.tripCompleted ? styles.btnDisabled : null]} onStartShouldSetResponder={() => (account === "1" || account === "3" || account === "2") && makeCallForDriver(allotments.find((allot) => allot.bookingId === booking._id && allot))}>
        <Text><FontAwesome6 name="phone" size={15} color="#000000" /></Text>
    </View>
    <View style={[styles.iconBg, booking.tripCompleted ? styles.btnDisabled : null]} onStartShouldSetResponder={() => (account === "1" || account === "3" || account === "2") && shareData(allotments.find((allot) => allot.bookingId === booking._id && allot))}>
        <Text><FontAwesome6 name="share" size={15} color="#000000" /></Text>
    </View>
    {
        ["1", "4"].includes(account) &&
        <View
            style={[
                styles.iconBg,
                booking.tripCompleted ? styles.btnDisabled : null, // Apply disabled style if trip is completed
            ]}
            onStartShouldSetResponder={() => updateTripCompleted(booking)} // Allow responder, required for onPress
        >
            <Text>
                <FontAwesome6 name="check" size={16} color="#000000" />
            </Text>
        </View>
    }
</View> */}