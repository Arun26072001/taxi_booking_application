import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { ScrollView, TouchableOpacity, View, Text, FlatList, TextInput, Platform } from 'react-native';
import Toast from "react-native-toast-message";
import { Center, Box, Heading, VStack, FormControl, Button, Radio, KeyboardAvoidingView } from "native-base";
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from "axios";
import { Picker } from '@react-native-picker/picker';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Loader from '@/components/ui/Loader';
import { EssentialValues } from '../../app/_layout';
import { styles } from '../../app/TablePageStyle';

// Memoized form components to prevent unnecessary re-renders
const MemoizedInput = React.memo(({ label, value, onChange, isRequired, isInvalid, errorMsg, ...props }) => (
    <FormControl isRequired={isRequired} isInvalid={isInvalid}>
        <FormControl.Label>{label}</FormControl.Label>
        <TextInput
            backgroundColor="white"
            style={styles.inputStyle}
            value={value}
            onChangeText={onChange}
            {...props}
        />
        <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
    </FormControl>
));

const MemoizedPicker = React.memo(({
    label,
    value,
    onChange,
    items,
    isRequired,
    isInvalid,
    errorMsg,
    placeholder,
    itemLabelProp = 'label',
    itemValueProp = 'value',
    renderItem
}) => (
    <FormControl isRequired={isRequired} isInvalid={isInvalid}>
        <FormControl.Label>{label}</FormControl.Label>
        <View style={styles.pickerContainer}>
            <Picker selectedValue={value} onValueChange={onChange} style={{ color: "black" }} >
                <Picker.Item label={placeholder} value="" />
                {items.map((item) => (
                    renderItem ? renderItem(item) : (
                        <Picker.Item
                            key={item._id || item}
                            label={item[itemLabelProp] || item}
                            value={item[itemValueProp] || item}
                        />
                    )
                ))}
            </Picker>
        </View>
        <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
    </FormControl>
));

const PlaceTag = React.memo(({ place, onRemove }) => (
    <Text style={styles.place} onPress={() => onRemove(place)}>
        {place} <FontAwesome6 name="xmark" size={15} color="#006A67" />
    </Text>
));

export default function Booking({ handleAddBooking, bookingId }) {
    const API_BASEURL = process.env.EXPO_PUBLIC_API_BASEURL;
    const { updateBooking, data } = useContext(EssentialValues);

    // State management
    const [isLoading, setIsLoading] = useState(false);
    const [show, setShow] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [pickupDate, setPickupDate] = useState("");
    const [pickupTime, setPickupTime] = useState("");
    const [dropDate, setDropDate] = useState("");
    const [dropTime, setDropTime] = useState("");
    const [bookingObj, setBookingObj] = useState({});
    const [isWorkingApi, setIsWorkingApi] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [visitPlace, setVisitPlace] = useState("");

    // Constants
    const sourcesOfBooking = useMemo(() => [
        "Company Duty",
        "Existing Customer",
        "Own Reference",
        "Customer Reference",
        "Walk-in"
    ], []);

    const tripTypes = useMemo(() => [
        "One-way Trip",
        "Round Trip",
        "Multi City Trip",
        "Hourly Rental",
        "Airport Transfer",
        "Tour Package"
    ], []);

    const vehicles = useMemo(() => [
        "Sedan", "SUV", "Tempo", "Others"
    ], []);

    // Memoized derived values
    const filteredDrivers = useMemo(() =>
        employees.filter((emp) => emp.account === 4),
        [employees]
    );

    const balanceToDriver = useMemo(() => {
        if (bookingObj?.totalPayment && bookingObj?.advancePayment) {
            return String(Number(bookingObj.totalPayment) - Number(bookingObj.advancePayment));
        }
        return "";
    }, [bookingObj?.totalPayment, bookingObj?.advancePayment]);

    function handlePickupChange(e, value) {

        if (show === "pickupDate") {
            const datevalue = `${new Date(value).getFullYear()}-${new Date(value).getMonth() + 1}-${new Date(value).getDate()}`;
            setPickupDate(datevalue);
        } else {
            const timeValue = `${new Date(value).getHours()}:${new Date(value).getMinutes()}`;
            setPickupTime(timeValue);
        }
        setShow("");
    }

    function handleDropChange(e, value) {

        if (show === "dropDate") {
            const datevalue = `${new Date(value).getFullYear()}-${new Date(value).getMonth() + 1}-${new Date(value).getDate()}`;
            setDropDate(datevalue);
        } else {
            const timeValue = `${new Date(value).getHours()}:${new Date(value).getMinutes()}`;
            setDropTime(timeValue);
        }
        setShow("");
    }

    const fillBookingForm = useCallback((value, name) => {
        const keys = name.split(".");
        if (keys.length > 1) {
            setBookingObj(prev => ({
                ...prev,
                [keys[0]]: {
                    ...prev[keys[0]],
                    [keys[1]]: value,
                }
            }));
        } else {
            setBookingObj(prev => ({
                ...prev,
                [name]: value,
            }));
        }
    }, []);

    const removePlace = useCallback((value) => {
        setBookingObj(prev => ({
            ...prev,
            placesToVisit: prev.placesToVisit.filter(place => place !== value)
        }));
    }, []);

    const resetPickupDropDtTime = useCallback(() => {
        setPickupDate("");
        setPickupTime("");
        setDropDate("");
        setDropTime("");
    }, []);

    // API calls
    const addBooking = useCallback(async () => {
        setIsWorkingApi(true);
        try {
            const newBooking = {
                ...bookingObj,
                balanceToDriver,
                pickupDateTime: `${pickupDate} ${pickupTime}`,
                dropDateTime: `${dropDate} ${dropTime}`
            };

            const response = await axios.post(`${API_BASEURL}/api/booking/${data._id}`, newBooking, {
                headers: { Authorization: data.token || "" }
            });

            Toast.show({ type: "success", text1: response.data.message });
            resetPickupDropDtTime();
            updateBooking();
            setBookingObj({});
            handleAddBooking();
        } catch (error) {
            setErrorMsg(error.response?.data?.error || "An error occurred");
            Toast.show({ type: "error", text1: error.response?.data?.error || "An error occurred" });
        } finally {
            setIsWorkingApi(false);
        }
    }, [bookingObj, pickupDate, pickupTime, dropDate, dropTime, data, API_BASEURL]);

    const editBooking = useCallback(async () => {
        setIsWorkingApi(true);
        try {
            const response = await axios.put(`${API_BASEURL}/api/booking/${bookingId}`, bookingObj, {
                headers: { Authorization: data.token || "" }
            });

            Toast.show({ type: "success", text1: response.data.message });
            resetPickupDropDtTime();
            updateBooking();
            setBookingObj({});
            handleAddBooking();
        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Failed",
                text2: error.response?.data?.error || "An error occurred"
            });
        } finally {
            setIsWorkingApi(false);
        }
    }, [bookingObj, bookingId, data, API_BASEURL]);

    const fetchEmps = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASEURL}/api/auth`, {
                headers: { Authorization: data.token || "" }
            });
            setEmployees(response.data);
        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Failed to Fetch Employees",
                text2: error.response?.data?.error || "An unexpected error occurred"
            });
        }
    }, [data.token, API_BASEURL]);

    const fetchBooking = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axios.get(`${API_BASEURL}/api/booking/${bookingId}`, {
                headers: { Authorization: data.token }
            });

            setBookingObj(response.data);
            const { pickupDateTime, dropDateTime } = response.data;
            setPickupDate(pickupDateTime?.split(" ")[0] || "");
            setPickupTime(pickupDateTime?.split(" ")[1] || "");
            setDropDate(dropDateTime?.split(" ")[0] || "");
            setDropTime(dropDateTime?.split(" ")[1] || "");
        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Failed to load booking",
                text2: error.response?.data?.error || "An error occurred"
            });
        } finally {
            setIsLoading(false);
        }
    }, [bookingId, data.token, API_BASEURL]);

    function getVisitPlace() {
        setBookingObj((pre) => ({
            ...pre,
            ["placesToVisit"]: [...(pre?.placesToVisit || []), visitPlace]
        }))
        setVisitPlace("");
    }

    function addBookedByPerson() {
        setBookingObj((pre) => ({
            ...pre,
            "bookedBy": data._id
        }))
    }

    // Effects
    useEffect(() => {
        if (bookingId) {
            fetchBooking();
        }
        addBookedByPerson()
    }, [bookingId, fetchBooking]);

    useEffect(() => {
        setIsLoading(true);
        Promise.all([fetchEmps()])
            .finally(() => setIsLoading(false));
    }, [fetchEmps]);

    // Render functions
    const renderPlaceTag = useCallback(({ item }) => (
        <PlaceTag place={item} onRemove={removePlace} />
    ), [removePlace]);

    const renderVehicleItem = useCallback((vehicle) => (
        <Picker.Item
            key={vehicle}
            label={`${vehicle}`}
            value={vehicle}
        />
    ), []);

    if (isLoading) {
        return <Loader color="blue" />;
    }

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
        >
            <ScrollView>
                <Center w="100%">
                    <Box safeArea p="2" py="2" w="100%" maxW="90%">
                        <Heading color="coolGray.800" _dark={{ color: "warmGray.50" }} fontWeight="semibold">
                            Trip Booking
                        </Heading>
                        <VStack space={3} mt="5">
                            {/* Source Of Booking */}
                            <MemoizedPicker
                                label="Source Of Booking"
                                value={bookingObj?.sourceOfBooking}
                                onChange={(e) => fillBookingForm(e, "sourceOfBooking")}
                                items={sourcesOfBooking}
                                isRequired
                                isInvalid={errorMsg.includes("sourceOfBooking")}
                                errorMsg={errorMsg}
                                placeholder="Select Source Of Booking"
                            />
                            {/* Booked By */}
                            <MemoizedPicker
                                label="Booked By"
                                value={bookingObj?.bookedBy}
                                onChange={(e) => fillBookingForm(e, "bookedBy")}
                                items={employees}
                                isRequired
                                isInvalid={errorMsg.includes("bookedBy")}
                                errorMsg={errorMsg}
                                placeholder="Select Booked By"
                                itemLabelProp="name"
                                itemValueProp="_id"
                            />
                            {/* Customer Name */}
                            <MemoizedInput
                                label="Customer Name"
                                value={bookingObj?.customerName}
                                onChange={(value) => fillBookingForm(value, "customerName")}
                                isRequired
                                isInvalid={errorMsg.includes("customerName")}
                                errorMsg={errorMsg}
                                type="text"
                            />
                            {/* Customer Contact */}
                            <MemoizedInput
                                label="Customer Contact"
                                value={bookingObj?.customerContact}
                                onChange={(value) => fillBookingForm(value, "customerContact")}
                                isRequired
                                isInvalid={errorMsg.includes("customerContact")}
                                errorMsg={errorMsg}
                                keyboardType="number-pad"
                                type="text"
                            />
                            {/* Customer Email */}
                            <MemoizedInput
                                label="Customer Email"
                                value={bookingObj?.email}
                                onChange={(value) => fillBookingForm(value, "email")}
                                isInvalid={errorMsg.includes("email")}
                                errorMsg={errorMsg}
                                keyboardType="email-address"
                                type="email"
                            />

                            {/* Trip Type */}
                            <MemoizedPicker
                                label="Trip Type"
                                value={bookingObj?.tripType}
                                onChange={(e) => fillBookingForm(e, "tripType")}
                                items={tripTypes}
                                isRequired
                                isInvalid={errorMsg.includes("tripType")}
                                errorMsg={errorMsg}
                                placeholder="Trip type"
                            />

                            {/* Number Of People */}
                            <MemoizedInput
                                label="Number Of People"
                                value={bookingObj?.numOfPeople ? String(bookingObj?.numOfPeople) : ""}
                                onChange={(value) => fillBookingForm(value, "numOfPeople")}
                                isRequired
                                isInvalid={errorMsg.includes("numOfPeople")}
                                errorMsg={errorMsg}
                                keyboardType="number-pad"
                            />

                            {/* Vehicle Type */}
                            <MemoizedPicker
                                label="Vehicle Type"
                                value={bookingObj?.vehicleType}
                                onChange={(e) => fillBookingForm(e, "vehicleType")}
                                items={vehicles}
                                isRequired
                                isInvalid={errorMsg.includes("vehicleType")}
                                errorMsg={errorMsg}
                                placeholder="Vehicle type"
                                renderItem={renderVehicleItem}
                            />
                            {/* Date Time Pickers */}
                            <FormControl>
                                <FormControl.Label>Pickup Date</FormControl.Label>
                                <TouchableOpacity onPress={() => setShow('pickupDate')} activeOpacity={0.7}>
                                    <TextInput
                                        style={styles.inputStyle}
                                        value={pickupDate}
                                        placeholder="Select pickup Date"
                                        editable={false}
                                        pointerEvents="none"
                                    />
                                </TouchableOpacity>

                                {show === 'pickupDate' && (
                                    <DateTimePicker
                                        value={new Date()}
                                        mode="date"
                                        minimumDate={new Date()}
                                        display="default"
                                        onChange={handlePickupChange}
                                    />
                                )}
                            </FormControl>
                            <FormControl>
                                <FormControl.Label>Pickup Time</FormControl.Label>
                                <TouchableOpacity onPress={() => setShow('pickupTime')} activeOpacity={0.7}>
                                    <TextInput
                                        style={styles.inputStyle}
                                        value={pickupTime}
                                        placeholder="Select pickup Time"
                                        editable={false}
                                        pointerEvents="none"
                                    />
                                </TouchableOpacity>

                                {show === 'pickupTime' && (
                                    <DateTimePicker
                                        value={new Date()}
                                        mode="time"
                                        minimumDate={new Date()}
                                        display="default"
                                        onChange={handlePickupChange}
                                    />
                                )}
                            </FormControl>

                            {/* Pickup Location */}
                            <MemoizedInput
                                label="Pickup Location"
                                value={bookingObj?.pickupLocation}
                                onChange={(value) => fillBookingForm(value, "pickupLocation")}
                                isRequired
                                isInvalid={errorMsg.includes("pickupLocation")}
                                errorMsg={errorMsg}
                                type="text"
                            />

                            {/* Pickup Location */}
                            <MemoizedInput
                                label="Pickup Location Link"
                                value={bookingObj?.pickupLocationLink}
                                onChange={(value) => fillBookingForm(value, "pickupLocationLink")}
                                isInvalid={errorMsg.includes("pickupLocationLink")}
                                errorMsg={errorMsg}
                                type="text"
                            />

                            <FormControl>
                                <FormControl.Label>Drop Date</FormControl.Label>
                                <TouchableOpacity onPress={() => setShow('dropDate')} activeOpacity={0.7}>
                                    <TextInput
                                        style={styles.inputStyle}
                                        value={dropDate}
                                        placeholder="Select drop Date"
                                        editable={false}
                                        pointerEvents="none"
                                    />
                                </TouchableOpacity>
                                {show === 'dropDate' && (
                                    <DateTimePicker
                                        value={new Date()}
                                        mode="date"
                                        minimumDate={new Date()}
                                        display="default"
                                        onChange={handleDropChange}
                                    />
                                )}
                            </FormControl>
                            <FormControl>
                                <FormControl.Label>Drop Time</FormControl.Label>
                                <TouchableOpacity onPress={() => setShow('dropTime')} activeOpacity={0.7}>
                                    <TextInput
                                        style={styles.inputStyle}
                                        value={dropTime}
                                        placeholder="Select Drop Time"
                                        editable={false}
                                        pointerEvents="none"
                                    />
                                </TouchableOpacity>

                                {show === 'dropTime' && (
                                    <DateTimePicker
                                        value={new Date()}
                                        mode="time"
                                        minimumDate={new Date()}
                                        display="default"
                                        onChange={handleDropChange}
                                    />
                                )}
                            </FormControl>

                            {/* Destination */}
                            <MemoizedInput
                                label="Destination"
                                value={bookingObj?.destination}
                                onChange={(value) => fillBookingForm(value, "destination")}
                                isRequired
                                isInvalid={errorMsg.includes("destination")}
                                errorMsg={errorMsg}
                                type="text"
                            />


                            {/* Visiting Places */}
                            <FormControl isRequired isInvalid={errorMsg.toLowerCase().includes("placestovisit")}>
                                <FormControl.Label>Visiting Places</FormControl.Label>
                                <View style={[styles.inputWithButtonContainer]}>
                                    <TextInput
                                        placeholder="Enter place"
                                        style={[styles.inputStyle, { flex: 1, backgroundColor: 'white', paddingVertical: 8, borderTopRightRadius: 0, borderBottomRightRadius: 0 }]}
                                        value={visitPlace}
                                        onChangeText={(e) => setVisitPlace(e?.trimStart())}
                                    />
                                    <Button
                                        size="md"
                                        rounded="none"
                                        backgroundColor="#0D4715"
                                        style={{ height: '100%', borderTopRightRadius: 30, borderBottomRightRadius: 30 }}
                                        isDisabled={!visitPlace}
                                        onPress={getVisitPlace}> Add </Button>
                                </View>
                                <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                            </FormControl>

                            <FlatList
                                horizontal
                                data={bookingObj?.placesToVisit || []}
                                renderItem={renderPlaceTag}
                                keyExtractor={(item, index) => index.toString()}
                                contentContainerStyle={styles.placesContainer}
                            />

                            {/* Notes */}
                            <MemoizedInput
                                label="Notes"
                                value={bookingObj?.notes}
                                onChange={(value) => fillBookingForm(value, "notes")}
                                isRequired
                                isInvalid={errorMsg.includes("notes")}
                                errorMsg={errorMsg}
                            />

                            {/* Km Allowed */}
                            <MemoizedInput
                                label="Km Allowed"
                                value={bookingObj?.kmAllowed ? String(bookingObj?.kmAllowed) : ""}
                                onChange={(value) => fillBookingForm(value, "kmAllowed")}
                                isRequired
                                isInvalid={errorMsg.includes("kmAllowed")}
                                errorMsg={errorMsg}
                                keyboardType="number-pad"
                            />

                            {/* Trip Amount */}
                            <MemoizedInput
                                label="Trip Amount"
                                value={bookingObj?.totalPayment ? String(bookingObj?.totalPayment) : ""}
                                onChange={(value) => fillBookingForm(value, "totalPayment")}
                                isRequired
                                isInvalid={errorMsg.includes("totalPayment")}
                                errorMsg={errorMsg}
                                keyboardType="number-pad"
                            />

                            {/* Advance Amount Paid */}
                            <MemoizedInput
                                label="Advance Amount Paid"
                                value={bookingObj?.advancePayment ? String(bookingObj?.advancePayment) : ""}
                                onChange={(value) => fillBookingForm(value, "advancePayment")}
                                isRequired
                                isInvalid={errorMsg.includes("advancePayment")}
                                errorMsg={errorMsg}
                                keyboardType="number-pad"
                            />

                            {/* Toll & Parking Charges */}
                            <FormControl isRequired isInvalid={errorMsg.includes("isIncludesTollAndParking")}>
                                <FormControl.Label>Toll & Parking Charges</FormControl.Label>
                                <Radio.Group
                                    name="ownerRadio"
                                    value={bookingObj.isIncludesTollAndParking?.toString()}
                                    onChange={(value) => fillBookingForm(value, "isIncludesTollAndParking")}
                                    flexDirection="row"
                                    justifyContent="space-between"
                                >
                                    <Radio
                                        value="Yes"
                                        my={1}
                                        _checked={{ borderColor: "#0D4715", _icon: { color: "#0D4715" }, _text: { color: "gray.400" } }}
                                    >Included</Radio>
                                    <Radio
                                        value="No"
                                        my={1}
                                        _checked={{ borderColor: "#0D4715", _icon: { color: "#0D4715" }, _text: { color: "gray.400" } }}
                                    >Not Included</Radio>
                                </Radio.Group>
                                <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                            </FormControl>

                            {/* Extra Kms Charge */}
                            <MemoizedInput
                                label="Extra Kms Charge"
                                value={bookingObj?.extraKmCharge ? String(bookingObj?.extraKmCharge) : ""}
                                onChange={(value) => fillBookingForm(value, "extraKmCharge")}
                                isRequired
                                isInvalid={errorMsg.includes("extraKmCharge")}
                                errorMsg={errorMsg}
                                keyboardType="number-pad"
                            />

                            {/* Extra Hours Charge */}
                            <MemoizedInput
                                label="Extra Hours Charge"
                                value={bookingObj?.extraHourCharge ? String(bookingObj?.extraHourCharge) : ""}
                                onChange={(value) => fillBookingForm(value, "extraHourCharge")}
                                isRequired
                                isInvalid={errorMsg.includes("extraHourCharge")}
                                errorMsg={errorMsg}
                                keyboardType="number-pad"
                            />

                            {/* Balance To Driver */}
                            <MemoizedInput
                                label="Balance To Driver"
                                value={balanceToDriver}
                                onChange={(value) => fillBookingForm(value, "balanceToDriver")}
                                isRequired
                                isInvalid={errorMsg.includes("balanceToDriver")}
                                errorMsg={errorMsg}
                                keyboardType="number-pad"
                                editable={false}
                            />

                            {/* Allotment Section */}
                            {bookingObj?.allotment && (
                                <>
                                    <MemoizedPicker
                                        label="Allotment Officer"
                                        value={bookingObj?.allotment?.allotmentOfficer}
                                        onChange={(value) => fillBookingForm(value, "allotment.allotmentOfficer")}
                                        items={employees}
                                        placeholder="Select Allotment Office"
                                        itemLabelProp="name"
                                        itemValueProp="_id"
                                    />

                                    <MemoizedPicker
                                        label="Driver"
                                        value={bookingObj?.allotment?.driver}
                                        onChange={(value) => fillBookingForm(value, "allotment.driver")}
                                        items={filteredDrivers}
                                        placeholder="Select Driver"
                                        itemLabelProp="name"
                                        itemValueProp="_id"
                                    />

                                    <MemoizedPicker
                                        label="Vehicle"
                                        value={bookingObj?.allotment?.vehicle}
                                        onChange={(value) => fillBookingForm(value, "allotment.vehicle")}
                                        items={vehicles}
                                        placeholder="Select Vehicle"
                                        itemLabelProp="name"
                                        itemValueProp="_id"
                                    />

                                    {bookingObj.vehicleIntrip && (
                                        <>
                                            <MemoizedInput
                                                label="Starting Km"
                                                value={String(bookingObj?.vehicleInTrip?.startingKm) || ""}
                                                onChange={(value) => fillBookingForm(value, "vehicleInTrip.startingKm")}
                                                keyboardType='numeric'
                                            />
                                            <MemoizedInput
                                                label="Closing Km"
                                                value={String(bookingObj?.vehicleInTrip?.closingKm) || ""}
                                                onChange={(value) => fillBookingForm(value, "vehicleInTrip.closingKm")}
                                                keyboardType='numeric'
                                            />
                                            <MemoizedInput
                                                label="Received Amount"
                                                value={String(bookingObj?.vehicleInTrip?.receivedAmount) || ""}
                                                onChange={(value) => fillBookingForm(value, "vehicleInTrip.receivedAmount")}
                                                keyboardType='numeric'
                                            />
                                        </>
                                    )}
                                </>
                            )}

                            <Button
                                style={styles.submitButton}
                                backgroundColor={"#0D4715"}
                                onPress={bookingId ? editBooking : addBooking}
                            >
                                {isWorkingApi ? <Loader color={"white"} /> : bookingId ? "Update Booking" : "Add Booking"}
                            </Button>
                            <Button
                                style={[styles.submitButton, { marginVertical: 0 }]}
                                onPress={handleAddBooking}
                                variant={"outline"}
                                borderColor={"#0D4715"}
                                _text={{ color: "#0D4715" }}
                            >
                                Back
                            </Button>
                        </VStack>
                    </Box>
                </Center>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

