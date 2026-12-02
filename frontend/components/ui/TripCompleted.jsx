import { KeyboardAvoidingView, Platform, ScrollView, TextInput } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import {
    Box,
    Button,
    Center,
    FormControl,
    Heading,
    VStack
} from 'native-base';
import axios from 'axios';
import { EssentialValues } from '../../app/_layout';
import Loader from './Loader';
import Toast from 'react-native-toast-message';
import { styles } from '../../app/TablePageStyle';

export default function TripCompleted({ handleCompleteTrip, booking, tripDetails }) {
    const { data, updateBooking } = useContext(EssentialValues);
    const API_BASEURL = process.env.EXPO_PUBLIC_API_BASEURL; // replace with actual
    const [tripCost, setTripCost] = useState({});
    const [errorMsg, setErrorMsg] = useState("");
    const [isWorkingApi, setIsWorkingApi] = useState(false);
    
    async function addTripCostData() {
        try {
            const newTripCostData = {
                ...tripCost,
                netProfit: (Number(booking.totalPayment) || 0) -
                    (Number(tripCost.vendorSettlements) || 0) -
                    (Number(tripCost.otherExpenses) || 0) -
                    (Number(tripCost.driverAmount) || 0) -
                    (Number(tripCost.serviceProvider) || 0) -
                    (Number(tripCost.dieselAmount) || 0)
            }
            const res = await axios.post(`${API_BASEURL}/api/trip-cost/${booking._id}`, newTripCostData, {
                headers: {
                    Authorization: data.token || ""
                }
            })
            Toast.show({
                type: "success",
                text1: "Success",
                text2: res.data.message
            })
            setTripCost({});
            handleCompleteTrip();
            updateBooking();
        } catch (error) {
            setErrorMsg(error.response.data.error)
            Toast.show({
                type: "error",
                text1: "Error",
                text2: error.response.data.error
            })
        }
    }

    function fillTripCostObj(value, name) {
        setTripCost((pre) => ({
            ...pre,
            [name]: value
        }))
    }

    useEffect(() => {
        async function fetchTripCostData() {
            try {
                setIsWorkingApi(true);
                const res = await axios.get(`${API_BASEURL}/api/trip-cost/${booking._id}`, {
                    headers: { Authorization: data.token }
                });
                setTripCost(res.data);
            } catch (error) {
                console.log("Error fetching trip data:", error);
                setTripCost({});
            } finally {
                setIsWorkingApi(false);
            }
        }
        fetchTripCostData()
    }, [])

    return (
        <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
              >
        <ScrollView>
            <Center>
                <Box safeArea w="100%" maxW="300">
                    <Heading size="lg" fontWeight="600" color="coolGray.800">
                        Trip Completion Details
                    </Heading>

                    <VStack space={3} mt="5">
                        {[
                            { label: 'Total Trip Amount', key: 'totalPayment' },
                            { label: 'Advance Received', key: 'advancePayment' },
                            { label: 'Balance Collected By Driver', key: 'receivedAmount' },
                            { label: 'Service Provider', key: 'serviceProvider' },
                            { label: 'Diesel Amount', key: 'dieselAmount' },
                            { label: 'Driver Amount', key: 'driverAmount' },
                            { label: 'Other Expenses', key: 'otherExpenses' },
                            { label: 'Vendor Settlement', key: 'vendorSettlements' },
                            { label: 'Net Profit', key: 'netProfit' }
                        ].map(({ label, key }) => (
                            <FormControl key={key} isRequired isInvalid={errorMsg.includes(key)}>
                                <FormControl.Label>{label}</FormControl.Label>
                                <TextInput
                                    style={[
                                        styles.inputStyle,
                                        { backgroundColor: ["totalPayment", "advancePayment", "receivedAmount"].includes(key) ? "#f5f5f5" : "white" }
                                    ]}
                                    editable={!["totalPayment", "advancePayment", "receivedAmount"].includes(key)}
                                    keyboardType={key === "serviceProvider" ? "default" : "numeric"}
                                    value={
                                        key === "totalPayment"
                                            ? String(booking.totalPayment ?? "")
                                            : key === "advancePayment"
                                                ? String(booking.advancePayment ?? "")
                                                : key === "receivedAmount"
                                                    ? String(booking.balanceToDriver ?? "")
                                                    : key === "netProfit"
                                                        ? tripCost
                                                            ? String(
                                                                (Number(booking.totalPayment) || 0) -
                                                                (Number(tripCost.vendorSettlements) || 0) -
                                                                (Number(tripCost.otherExpenses) || 0) -
                                                                (Number(tripCost.driverAmount) || 0) -
                                                                (Number(tripCost.serviceProvider) || 0) -
                                                                (Number(tripCost.dieselAmount) || 0)
                                                            )
                                                            : ""
                                                        : tripCost?.[key] !== undefined
                                                            ? String(tripCost[key])
                                                            : ""
                                    }
                                    onChangeText={(value) => fillTripCostObj(value, key)}
                                />
                                <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                            </FormControl>
                        ))}

                        <Button mt="5" backgroundColor="#0D4715" onPress={addTripCostData} style={styles.submitButton}>
                            {isWorkingApi ? <Loader color="white" /> : "Complete Trip"}
                        </Button>

                        <Button
                            variant="outline"
                            style={[styles.submitButton, { marginVertical: 0 }]}
                            onPress={handleCompleteTrip}
                            _text={{ color: "#0D4715" }}
                            borderColor="#0D4715"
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
    
        // async function updateTripCompletedData() {
        //     try {
        //         setIsWorkingApi(true);
        //         await axios.put(`${API_BASEURL}/api/trip-complete/${completedTripData._id}`, updatedData, {
        //             headers: { Authorization: data.token }
        //         });
    
        //         Toast.show({
        //             type: "success",
        //             text1: "Success",
        //             text2: "Trip Completed successfully"
        //         });
        //         handleCompleteTrip(); // Optional: check if it's defined
        //     } catch (error) {
        //         console.log("Error updating trip:", error.response.data.error);
        //     } finally {
        //         setIsWorkingApi(false);
        //     }
        // }
        // console.log(booking);
