import { View, ScrollView, Text, Pressable, RefreshControl, TextInput } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import * as Updates from "expo-updates";
import Toast from 'react-native-toast-message';
import { Input, Box } from 'native-base';
import CommonModal from '../../components/CommonModal';
import Loader from '@/components/ui/Loader';
import { EssentialValues } from '../_layout';
import { styles } from "../TablePageStyle";
import Entypo from '@expo/vector-icons/Entypo';

export default function Customers() {
  const API_BASEURL = process.env.EXPO_PUBLIC_API_BASEURL;
  const { data } = useContext(EssentialValues)
  const [customers, setCustomers] = useState([]);
  const [filteredCus, setFilteredCus] = useState([]);
  const [cusName, setCusName] = useState('');
  // For search functionality
  const [customerData, setCustomerData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isView, setIsView] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

   const onRefresh = async () => {
        setRefreshing(true);
        fetchCustomers();
        setRefreshing(false);
    };

    async function fetchCustomers() {
      setIsLoading(true);
      try {
        const response = await axios.get(`${API_BASEURL}/api/booking/customers`, {
          headers: { Authorization: data.token }
        });
        setCustomers(response.data.customers);
        setFilteredCus(response.data.customers)
      } catch (error) {
        console.log("error in fetch customers", error);
      } finally {
        setIsLoading(false)
      }
    }
  useEffect(() => {

    fetchCustomers();
  }, [])

  function handleViewCusData(cusData) {
    if (isView) {
      setCustomerData({})
    } else {
      setCustomerData(cusData)
    }
    setIsView(!isView)
  }
  // Filter customers based on search term
  useEffect(() => {
    function filterCustomer() {
      if (cusName === "") {
        setCustomers(filteredCus)
      } else {
        setCustomers(filteredCus.filter((cus) => cus.customerName.toLowerCase().includes(cusName.toLowerCase())))
      }
    }
    filterCustomer();
  }, [cusName])

  async function viewData(email) {
    try {
      setIsLoading(true);
      const res = await axios.get(`${API_BASEURL}/api/booking/customer/${email}`, {
        headers: { Authorization: data.token }
      });
      setCustomerData(res.data);
      setIsView(true);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "failed",
        text2: error.response.data.error
      })
    } finally {
      setIsLoading(false);
    }
  }

  return (
    isLoading ? <Loader /> :
      isView ? <CommonModal customerData={customerData} isView={isView} handleViewCusData={handleViewCusData} /> :
        <Box style={{ paddingVertical: 15 }}>
          <TextInput
            placeholder="Search by Customer name"
            placeholderTextColor={"gray"}
            value={cusName}
            onChangeText={setCusName}
            style={[styles.searchInput, {
              padding: 12,
              fontSize: 18
            }]}
          />
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            style={{ paddingHorizontal: 15 }}>
            <View style={[styles.container, { marginBottom: 40 }]}>
              {isLoading ? <Loader size="lg" /> : (
                customers.length > 0 ? customers.map((rowData, rowIndex) => (
                  <Box bg="white" p="4" w="100%" maxW="500" key={rowIndex} alignSelf="center" borderRadius="xl" mt="4" style={styles.container}>
                    <View style={styles.batch}>
                      <Text style={{ color: "white" }}>{rowData.tripType}</Text>
                      <Pressable onPress={() => viewData(rowData.email)} >
                        <Entypo name="eye" size={18} color="white" />
                      </Pressable>
                    </View>
                    <Text style={styles.cardTxt}>Name: {rowData.customerName}</Text>
                    <Text style={styles.cardTxt}>Contact: {rowData.customerContact}</Text>
                    <Text style={styles.cardTxt}>Email: {rowData.email}</Text>
                    <Text style={styles.cardTxt}>No Of People: {rowData.numOfPeople}</Text>
                    <Text style={styles.cardTxt}>Pickup & Drop: {rowData.pickupLocation} - {rowData.destination}</Text>
                  </Box>
                )) : <Text style={styles.noDataText}>No Customers found</Text>
              )}
            </View>
          </ScrollView>
        </Box>
  );
}


