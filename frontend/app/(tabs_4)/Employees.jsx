import { useContext, useEffect, useState } from "react";
import { ScrollView, Text, View, TouchableOpacity, Pressable, Alert, TextInput, RefreshControl, Platform, KeyboardAvoidingView } from "react-native";
import { Button, Box, Heading, VStack, FormControl, Center } from "native-base";
import axios from "axios";
import Toast from "react-native-toast-message";
import { Picker } from '@react-native-picker/picker';
import { EssentialValues } from "../_layout";
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Loader from "@/components/ui/Loader";
import Entypo from '@expo/vector-icons/Entypo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { styles } from "../TablePageStyle";

export default function Employees() {
    const API_BASEURL = process.env.EXPO_PUBLIC_API_BASEURL;
    const { data } = useContext(EssentialValues);
    const [isWorkingApi, setIsWorkingApi] = useState(false);
    const [employees, setEmployees] = useState([]);
    const [filteredEmps, setfilteredEmps] = useState([]);
    const [empData, setEmpData] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [isChangeEmp, setIsChangeEmp] = useState(false);
    const [empName, setEmpName] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        fetchEmployees();
        setRefreshing(false);
    };

    function updateRegisterData(value, name) {
        setEmpData((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    function handleToggleForm() {
        setIsChangeEmp(!isChangeEmp);
    }

    async function fetchEmployees() {
        setIsLoading(true);
        try {
            const res = await axios.get(`${API_BASEURL}/api/auth/drivers/${data._id}`, {
                headers: { Authorization: data.token || "" }
            });
            setEmployees(res.data);
            setfilteredEmps(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        function filterEmployees() {
            if (empName === "") {
                setEmployees(filteredEmps)
            } else {
                setEmployees(filteredEmps.filter((emp) => emp.name.toLowerCase().includes(empName.toLowerCase())))
            }
        }
        filterEmployees();
    }, [empName])

    async function addEmployee() {
        setIsWorkingApi(true);
        try {
            const response = await axios.post(`${API_BASEURL}/api/auth/add-driver/${data._id}`, empData, {
                headers: { Authorization: data.token || "" }
            });
            Toast.show({ type: "success", text1: "Success", text2: response.data.message });
            setEmpData({});
            fetchEmployees();
            handleToggleForm();
        } catch (error) {
            console.log(error);
            setErrorMsg(error.response.data.error)
            Toast.show({ type: "error", text1: "Failed", text2: error?.response?.data?.error || "An error occurred" });
        } finally {
            setIsWorkingApi(false);
        }
    }

    function chooseToDeleteEmployee(item) {
        Alert.alert("Delete Vehicle", `Are you sure you want to delete ${item.name} ?`, [
            {
                text: 'Cancel',
                onPress: () => console.log('Cancel Pressed'),
                style: 'cancel',
            },
            { text: 'OK', onPress: () => deleteEmployee(item._id) },

        ])
    }

    async function deleteEmployee(empId) {
        try {
            const res = await axios.delete(`${API_BASEURL}/api/auth/${empId}`, {
                headers: {
                    Authorization: data.token || ""
                }
            })
            Toast.show({
                type: "success",
                text1: "Success",
                text2: res.data.message
            })
            fetchEmployees();
        } catch (error) {
            console.log(error);
            console.log("Error in delete employee", error.response.data.error);
        }
    }

    async function editEmp() {
        try {
            setIsWorkingApi(true);
            const res = await axios.put(`${API_BASEURL}/api/auth/${empData._id}`, empData, {
                headers: {
                    Authorization: data.token || ""
                }
            })
            Toast.show({ type: "success", text1: "Success", text2: res.data.message })
            handleToggleForm()
            fetchEmployees();
            setEmpData({});
        } catch (error) {
            setErrorMsg(error.response.data.error)
            Toast.show({ type: "error", text1: "Error", text2: error.response.data.error })
        } finally {
            setIsWorkingApi(false);
        }
    }

    useEffect(() => {
        fetchEmployees();
    }, []);

    return (
        isChangeEmp ?
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
            >
                <ScrollView>
                    <Center>
                        <Box safeArea p="2" py="2" w="100%" maxW="80%">
                            <Heading size="lg">{empData._id ? "Update" : "Register"} a {empData._id ? "Exist" : "New"} User</Heading>
                            <Heading mt="1" size="xs" color="gray.600">Sign up to continue!</Heading>
                            <VStack space={3} mt="5">

                                {/* Name */}
                                <FormControl isRequired isInvalid={errorMsg.includes("name")}>
                                    <FormControl.Label>Name</FormControl.Label>
                                    <TextInput
                                        style={styles.inputStyle}
                                        value={empData?.name}
                                        onChangeText={(value) => updateRegisterData(value, "name")}
                                    />
                                    <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                                </FormControl>

                                {/* Email */}
                                <FormControl isRequired isInvalid={errorMsg.toLowerCase().includes("email")}>
                                    <FormControl.Label>Email ID</FormControl.Label>
                                    <TextInput
                                        style={styles.inputStyle}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        value={empData?.email}
                                        onChangeText={(value) => updateRegisterData(value, "email")}
                                    />
                                    <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                                </FormControl>

                                {/* Password */}
                                <FormControl isRequired isInvalid={errorMsg.includes("password")}>
                                    <FormControl.Label>Password</FormControl.Label>
                                    <TextInput
                                        style={styles.inputStyle}
                                        value={empData?.password}
                                        onChangeText={(value) => updateRegisterData(value, "password")}
                                    />
                                    <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                                </FormControl>

                                {/* Contact */}
                                <FormControl isRequired isInvalid={errorMsg.includes("contact")}>
                                    <FormControl.Label>Contact</FormControl.Label>
                                    <TextInput
                                        style={styles.inputStyle}
                                        keyboardType="number-pad"
                                        value={empData?.contact}
                                        onChangeText={(value) => updateRegisterData(value, "contact")}
                                    />
                                    <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                                </FormControl>

                                {/* Role Picker */}
                                <FormControl isRequired isInvalid={errorMsg.includes("role")}>
                                    <FormControl.Label>Role</FormControl.Label>
                                    <View style={styles.pickerWrapperStyle}>
                                        <Picker
                                            selectedValue={empData?.role}
                                            style={{ color: "black" }}
                                            onValueChange={(value) => updateRegisterData(value, "role")}
                                        >
                                            <Picker.Item label="Select Role" value="" />
                                            <Picker.Item label="Admin" value="Admin" />
                                            <Picker.Item label="Manager" value="Manager" />
                                            <Picker.Item label="Accountant" value="Accountant" />
                                            <Picker.Item label="Consultant" value="Consultant" />
                                            <Picker.Item label="Driver" value="Driver" />
                                            <Picker.Item label="Vendor" value="Vendor" />
                                        </Picker>
                                    </View>
                                    <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                                </FormControl>

                                {/* Optional Fields */}
                                {[
                                    ["blood", "Blood Group"],
                                    ["address", "Address"],
                                    ["emergencyConNumber", "Emergency Contact Number"],
                                    ["emergencyConPerson", "Emergency Contact Person Name"],
                                    ["homeLocation", "Home Location Link"],
                                    ["drivingLicence", "Driving Licence"],
                                    ["aadharCard", "Aadhar Card"],
                                    ["bankAccount", "Bank Account"],
                                    ["gPayNumber", "GPay Number"]
                                ].map(([key, label]) => (
                                    <FormControl
                                        key={key}
                                        isRequired={["aadharCard", "bankAccount", "address"].includes(key)}
                                        isInvalid={errorMsg.includes(key)}
                                    >
                                        <FormControl.Label>{label}</FormControl.Label>
                                        <TextInput
                                            style={styles.inputStyle}
                                            keyboardType={
                                                ["bankAccount", "gPayNumber", "aadharCard", "emergencyConNumber"].includes(key)
                                                    ? "number-pad"
                                                    : "default"
                                            }
                                            value={empData?.[key]}
                                            onChangeText={(value) => updateRegisterData(value, key)}
                                        />
                                        <FormControl.ErrorMessage>{errorMsg}</FormControl.ErrorMessage>
                                    </FormControl>
                                ))}

                                {/* Buttons */}
                                <Button
                                    mt={4}
                                    backgroundColor="#0D4715"
                                    style={{ borderRadius: 30 }}
                                    onPress={empData._id ? editEmp : addEmployee}
                                >
                                    {isWorkingApi ? <Loader color="white" /> : empData._id ? "Update" : "Add"}
                                </Button>

                                <Button
                                    variant="outline"
                                    style={{ borderRadius: 30 }}
                                    onPress={() => {
                                        setEmpData({});
                                        handleToggleForm();
                                    }}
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
            :
            <View style={{ flex: 1 }}>
                <Box style={{ paddingVertical: 15, flex: 1 }}>
                    <TextInput
                        placeholder="Search By Employee Name"
                        value={empName}
                        placeholderTextColor={"gray"}
                        onChangeText={setEmpName}
                        style={[styles.searchInput, {
                            padding: 12,
                            fontSize: 18
                        }]}
                    />
                    {
                        isLoading ? <Loader /> :
                            <ScrollView style={{ paddingHorizontal: 15 }}
                                refreshControl={<RefreshControl onRefresh={onRefresh} refreshing={refreshing} />}>
                                <View style={[styles.container, { marginBottom: 40 }]}>
                                    {isLoading ? <Loader size="lg" /> : (
                                        employees.length > 0 ? employees.map((rowData, rowIndex) => (
                                            <Box bg="white" p="4" w="100%" maxW="500" key={rowIndex} alignSelf="center" borderRadius="xl" mt="4" style={styles.container}>
                                                <View style={styles.batch}>
                                                    <Text style={{ color: "white" }}>{rowData.role}</Text>
                                                    <Pressable onPress={() => {
                                                        setEmpData(rowData)
                                                        handleToggleForm()
                                                    }} >
                                                        <Entypo name="edit" size={15} color="white" />
                                                    </Pressable>
                                                </View>
                                                <Text style={styles.cardTxt}>Name: {rowData.name}</Text>
                                                <Text style={styles.cardTxt}>Email: {rowData.email}</Text>
                                                <Text style={styles.cardTxt}>Password: {"******"}</Text>
                                                <Text style={styles.cardTxt}>Contact: {rowData.contact}</Text>
                                                <Pressable style={[styles.IconStyle, { backgroundColor: "#F16767" }]} onPress={() => chooseToDeleteEmployee(rowData)} ><MaterialIcons name="delete" size={24} color="white" /></Pressable>
                                            </Box>
                                        )) : <Text style={styles.noDataText}>No Employees found</Text>

                                    )}
                                </View>
                            </ScrollView>
                    }
                </Box>
                <TouchableOpacity style={styles.floatingButton} onPress={handleToggleForm}>
                    <FontAwesome6 name="plus" size={24} color="white" />
                </TouchableOpacity>
            </View>
    );
}