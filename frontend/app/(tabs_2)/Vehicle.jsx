import React, { useContext, useEffect, useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Alert, Pressable, TextInput, RefreshControl, KeyboardAvoidingView, Platform } from "react-native";
import { Box, Heading, VStack, FormControl, Input, Button, Center, Radio } from "native-base";
import axios from 'axios';
import * as Updates from "expo-updates";
import DateTimePicker from '@react-native-community/datetimepicker';
import { EssentialValues } from "../_layout";
import Toast from 'react-native-toast-message';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Loader from '@/components/ui/Loader';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Entypo from '@expo/vector-icons/Entypo';
import { styles } from "../TablePageStyle";

export default function Vehicle() {
    const API_BASEURL = process.env.EXPO_PUBLIC_API_BASEURL;
    const { data } = useContext(EssentialValues);
    const { token, _id } = data;
    const [vehicle, setVehicle] = useState({});
    const [vehicles, setVehicles] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isWorkingApi, setIsWorkingApi] = useState(false);
    const [isChangeVehicle, setIsChangevehicle] = useState(false);
    const [vehicleName, setVehicleName] = useState('');
    const [show, setShow] = useState(null);
    const [filteredVehicles, setFilteredVehicles] = useState([]);
    const [errorMsg, setErrorMsg] = useState("");
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        fetchVehicles();
        setRefreshing(false);
    };

    function addVehicleObj(value, name) {
        setVehicle((pre) => ({
            ...pre,
            [name]: value
        }));
    }

    function handleDateValue(event, value, name) {
        if (show === "FC") {
            const datevalue = `${new Date(value).getFullYear()}-${new Date(value).getMonth() + 1}-${new Date(value).getDate()}`;
            setVehicle((pre) => ({
                ...pre,
                [name]: datevalue
            }));
            setShow("")
        } else {
            const datevalue = `${new Date(value).getFullYear()}-${new Date(value).getMonth() + 1}-${new Date(value).getDate()}`;
            setVehicle((pre) => ({
                ...pre,
                [name]: datevalue
            }));
            setShow("")
        }
    }

    // add vehicle
    async function addVehicle() {
        setIsWorkingApi(true);
        try {
            const res = await axios.post(`${API_BASEURL}/api/vehicle/${_id}`, vehicle,
                {
                    headers: {
                        Authorization: token || ""
                    }
                }
            );
            Toast.show({
                type: "success",
                text1: "Success",
                text2: res.data.message
            });
            setVehicle({});
            handleChangeVehicle();
            fetchVehicles();
        } catch (error) {
            console.log(error);

            setErrorMsg(error.response.data.error)
            Toast.show({
                type: "error",
                text1: "Failed",
                text2: error.response.data.error
            });
        } finally {
            setIsWorkingApi(false);
        }
    }


    // get all vehicles data
    async function fetchVehicles() {
        setIsLoading(true)
        try {
            const res = await axios.get(`${API_BASEURL}/api/vehicle/${_id}`, {
                headers: {
                    Authorization: token || ""
                }
            })

            setVehicles(res.data);
            setFilteredVehicles(res.data);
        } catch (error) {
            console.log("error in fetch vehicles", error.response.data.error);
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        // Filter customers based on search term
        if (vehicleName === "") {
            setVehicles(filteredVehicles)
        } else {
            setVehicles(filteredVehicles?.filter((taxi) => taxi?.name?.toLowerCase()?.includes(vehicleName.toLowerCase())))
        }
    }, [vehicleName])

    function handleChangeVehicle() {
        if (isChangeVehicle) {
            setVehicle({})
        }
        setIsChangevehicle(!isChangeVehicle)
    }

    async function editVehicle() {
        setIsWorkingApi(true);
        try {
            const res = await axios.put(`${API_BASEURL}/api/vehicle/${vehicle._id}`, vehicle,
                {
                    headers: {
                        Authorization: token || ""
                    }
                });
            Toast.show({
                type: "success",
                text1: "Success",
                text2: res.data.message
            })
            setVehicle({});
            fetchVehicles();
            handleChangeVehicle()
        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Failed",
                text2: error.response.data.error
            })
        } finally {
            setIsWorkingApi(false);
        }
    }

    async function deleteVehicle(vehicleId) {
        try {
            const res = await axios.delete(`${API_BASEURL}/api/vehicle/${vehicleId}`, {
                headers: {
                    Authorization: token
                }
            })
            Toast.show({
                type: "success",
                text1: "Success",
                text2: res.data.message
            })
            fetchVehicles();
        } catch (error) {
            console.log("error in delete vehicle", error);
        }
    }

    function chooseToDeleteVehicle(item) {
        Alert.alert("Delete Vehicle", "Are you sure you want to delete Vehicle ?", [
            {
                text: 'Cancel',
                onPress: () => console.log('Cancel Pressed'),
                style: 'cancel',
            },
            { text: 'OK', onPress: () => deleteVehicle(item._id) },

        ])
    }

    useEffect(() => {
        fetchVehicles();
    }, [])

    return (
        isChangeVehicle ?
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
            >
                <ScrollView>
                    <Center>
                        <Box safeArea w="100%" maxW="300">
                            <Heading size="lg" fontWeight="600" color="coolGray.800">
                                {vehicle._id ? "Edit" : "New"} Vehicle Details
                            </Heading>
                            <VStack space={3} mt="5">
                                {[
                                    ["name", "Vehicle Name", "default"],
                                    ["capacity", "Vehicle Capacity", "numeric"],
                                    ["type", "Vehicle Type", "default"],
                                    ["registeredOwnerName", "Registered Owner Name", "default"],
                                    ["mfgYear", "Manufacturing Year", "numeric"],
                                    ["vehicleNo", "Vehicle Number", "default"]
                                ].map(([key, label, keyboard]) => (
                                    <FormControl key={key} isRequired isInvalid={errorMsg.includes(key)}>
                                        <FormControl.Label>{label}</FormControl.Label>
                                        <TextInput
                                            style={styles.inputStyle}
                                            keyboardType={keyboard}
                                            value={vehicle?.[key] ? String(vehicle[key]) : ""}
                                            onChangeText={(value) => addVehicleObj(value, key)}
                                        />
                                        <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                                    </FormControl>
                                ))}

                                {/* Fitness Certificate Expiry */}
                                <FormControl isRequired isInvalid={errorMsg.includes("FCExpireDate")}>
                                    <FormControl.Label>Fitness Certificate Expire Date</FormControl.Label>
                                    <TextInput
                                        style={styles.inputStyle}
                                        value={vehicle?.FCExpireDate ? new Date(vehicle?.FCExpireDate)?.toISOString()?.split("T")[0] : ""}
                                        onFocus={() => setShow("FC")}
                                    />
                                    {show === "FC" && (
                                        <DateTimePicker
                                            value={new Date()}
                                            mode="date"
                                            minimumDate={new Date()}
                                            display="default"
                                            onChange={(event, date) => handleDateValue(event, date, "FCExpireDate")}
                                        />
                                    )}
                                    <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                                </FormControl>

                                {/* Insurance Expiry */}
                                <FormControl isRequired isInvalid={errorMsg.includes("insuranceExpireDate")}>
                                    <FormControl.Label>Insurance Expire Date</FormControl.Label>
                                    <TextInput
                                        style={styles.inputStyle}
                                        value={vehicle?.insuranceExpireDate ? new Date(vehicle?.insuranceExpireDate).toISOString().split("T")[0] : ""}
                                        onFocus={() => setShow("insurance")}
                                    />
                                    {show === "insurance" && (
                                        <DateTimePicker
                                            value={new Date()}
                                            mode="date"
                                            minimumDate={new Date()}
                                            display="default"
                                            onChange={(event, date) => handleDateValue(event, date, "insuranceExpireDate")}
                                        />
                                    )}
                                    <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                                </FormControl>

                                {/* Owner Radio Buttons */}
                                <FormControl isRequired isInvalid={errorMsg.includes("ownerCumDriver")}>
                                    <FormControl.Label>Is Owner of Vehicle</FormControl.Label>
                                    <Radio.Group
                                        name="ownerRadio"
                                        value={vehicle.ownerCumDriver?.toString()}
                                        onChange={(value) => addVehicleObj(value === "true", "ownerCumDriver")}
                                        flexDirection="row"
                                        justifyContent="space-between"
                                    >
                                        <Radio value="true" my={1} _checked={{ borderColor: "#0D4715", _icon: { color: "#0D4715" } }}>Owner</Radio>
                                        <Radio value="false" my={1} _checked={{ borderColor: "#0D4715", _icon: { color: "#0D4715" } }}>Not Owner</Radio>
                                    </Radio.Group>
                                    <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                                </FormControl>

                                {/* Buttons */}
                                <Button mt={5} borderRadius={30} backgroundColor={"#0D4715"} onPress={vehicle._id ? editVehicle : addVehicle}>
                                    {isWorkingApi ? <Loader color="white" /> : vehicle._id ? "Update Vehicle" : "Add Vehicle"}
                                </Button>
                                <Button variant="outline" borderRadius={30} onPress={handleChangeVehicle} _text={{ color: "#0D4715" }} borderColor="#0D4715">
                                    Back
                                </Button>
                            </VStack>
                        </Box>
                    </Center>
                </ScrollView>
            </KeyboardAvoidingView>
            :
            <View style={{ flex: 1 }}>
                <Box style={{ paddingVertical: 15, flex: 1 }}>
                    <TextInput
                        placeholder="Search by vehicle name"
                        placeholderTextColor={"gray"}
                        value={vehicleName}
                        onChangeText={setVehicleName}
                        style={[styles.searchInput, {
                            padding: 12,
                            fontSize: 18
                        }]}
                    />
                    {
                        isLoading ? <Loader /> :
                            <ScrollView style={{ paddingHorizontal: 15 }} refreshControl={
                                <RefreshControl onRefresh={onRefresh} refreshing={refreshing} />}>
                                <View style={[styles.container, { marginBottom: 40 }]}>
                                    {isLoading ? <Loader size="lg" /> : (
                                        vehicles.length > 0 ? vehicles.map((rowData, rowIndex) => (
                                            <Box bg="white" p="4" w="100%" maxW="500" key={rowIndex} alignSelf="center" borderRadius="xl" mt="4" style={styles.container}>
                                                <View style={styles.batch}>
                                                    <Text style={{ color: "white" }} >{rowData.type}</Text>
                                                    <Pressable onPress={() => {
                                                        setVehicle(rowData)
                                                        handleChangeVehicle()
                                                    }}>
                                                        <Text>
                                                            <Entypo name="edit" size={12} color="white" />
                                                        </Text>
                                                    </Pressable>
                                                </View>
                                                <Text style={styles.cardTxt}>Name: {rowData.name}</Text>
                                                <Text style={styles.cardTxt}>Capacity: {rowData.capacity}</Text>
                                                <Text style={styles.cardTxt}>Vehicle No: {rowData.vehicleNo}</Text>
                                                <Text style={styles.cardTxt}>Insurance Expire Date: {rowData?.insuranceExpireDate?.split("T")[0]}</Text>
                                                <Text style={styles.cardTxt}>FC Expire Date: {rowData?.FCExpireDate?.split("T")[0]}</Text>
                                                <View style={[styles.IconStyle, { backgroundColor: "#F16767" }]} >
                                                    <MaterialIcons name="delete" onPress={() => chooseToDeleteVehicle(rowData)} size={24} color="white" />
                                                </View>
                                            </Box>
                                        )) : <Text style={styles.noDataText}>No Vehicles found</Text>

                                    )}
                                </View>
                            </ScrollView>
                    }
                </Box>
                <TouchableOpacity style={styles.floatingButton} onPress={handleChangeVehicle}>
                    <FontAwesome6 name="plus" size={24} color="white" />
                </TouchableOpacity>
            </View>
    );
}