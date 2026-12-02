import { ScrollView, View, Image, TextInput } from "react-native";
import {
  Box, Heading, HStack, VStack, FormControl, Button, Text,
} from "native-base";
import Loader from "@/components/ui/Loader";
import { MaterialIcons } from '@expo/vector-icons';
import { styles } from "../../app/TablePageStyle";
import { useState, useEffect } from "react";

export default function TripDetails({ handleTripDetails, updateTripDetails, isWorkingApi, bookingData, tripDetails, fillCompleteTrip }) {
  const [ranKm, setRanKm] = useState(0);

  useEffect(() => {
    const starting = Number(tripDetails.startingKm);
    const closing = Number(tripDetails.closingKm);
    if (!isNaN(starting) && !isNaN(closing)) {
      setRanKm(closing - starting);
    }
  }, [tripDetails.startingKm, tripDetails.closingKm]);

  const receivedAmount = () => {
    const allowed = Number(bookingData.kmAllowed);
    const balance = Number(bookingData.balanceToDriver);
    const extraCharge = Number(bookingData.extraKmCharge);

    if (!isNaN(allowed) && !isNaN(balance) && !isNaN(extraCharge)) {
      if (ranKm > allowed) {
        return String((ranKm - allowed) * extraCharge + balance);
      } else {
        return String(balance);
      }
    }
    return "";
  };

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
      }}
    >
      <Box safeArea p="4" w="90%" maxW="340">
        <Heading size="lg" fontWeight="600" color="coolGray.800">
          Trip Details Form
        </Heading>

        <VStack space={4} mt="5">
          {/* Starting KM */}
          <FormControl>
            <FormControl.Label>Starting KM</FormControl.Label>
            <TextInput
              style={[styles.inputStyle, { backgroundColor: "#f5f5f5" }]}
              keyboardType="number-pad"
              value={tripDetails?.startingKm ? String(tripDetails.startingKm) : ""}
              onChangeText={(value) => fillCompleteTrip(value, "startingKm")}
              editable={false}
            />
          </FormControl>

          {tripDetails?.startingKmImg && (
            <View style={styles.imageBox}>
              <Text style={styles.imageLabel}>Starting KM Image</Text>
              <Image source={{ uri: tripDetails.startingKmImg }} style={styles.img} />
            </View>
          )}

          {/* Closing KM */}
          <FormControl>
            <FormControl.Label>Closing KM</FormControl.Label>
            <TextInput
              style={[styles.inputStyle, { backgroundColor: "#f5f5f5" }]}
              keyboardType="number-pad"
              editable={false}
              value={tripDetails?.closingKm ? String(tripDetails.closingKm) : ""}
              onChangeText={(value) => fillCompleteTrip(value, "closingKm")}
            />
          </FormControl>

          {tripDetails?.closingKmImg && (
            <View style={styles.imageBox}>
              <Text style={styles.imageLabel}>Closing KM Image</Text>
              <Image source={{ uri: tripDetails.closingKmImg }} style={styles.img} />
            </View>
          )}

          {/* Total Running KM */}
          <FormControl>
            <FormControl.Label>Total Running KM</FormControl.Label>
            <TextInput
              style={[styles.inputStyle, { backgroundColor: "#f5f5f5" }]}
              keyboardType="number-pad"
              editable={false}
              value={tripDetails?.startingKm && tripDetails?.closingKm ? String(ranKm) : ""}
              onChangeText={(value) => fillCompleteTrip(value, "totalRunningKm")}
            />
          </FormControl>

          {/* Received Amount */}
          <FormControl>
            <FormControl.Label>Balance Received Amount</FormControl.Label>
            <TextInput
              style={[styles.inputStyle, { backgroundColor: "#f5f5f5" }]}
              keyboardType="number-pad"
              value={receivedAmount()}
              editable={false}
              onChangeText={(value) => fillCompleteTrip(value, "receivedAmount")}
            />
          </FormControl>

          {/* Toll and Parking */}
          {bookingData.isIncludesTollAndParking === "No" && (
            <FormControl>
              <FormControl.Label>Toll and Parking Charges</FormControl.Label>
              <TextInput
                style={styles.inputStyle}
                keyboardType="number-pad"
                value={tripDetails?.tollParkingCharge ? String(tripDetails.tollParkingCharge) : ""}
                onChangeText={(value) => fillCompleteTrip(value, "tollParkingCharge")}
              />
            </FormControl>
          )}

          {/* Amount Info Box */}
          <Box
            bg="white"
            p={4}
            rounded="2xl"
            shadow={2}
            borderWidth={1}
            borderColor="#E0E0E0"
            mt={2}
          >
            <VStack space={2}>
              <HStack alignItems="center" space={2}>
                <MaterialIcons name="account-balance-wallet" size={24} color="brown" />
                <Text fontSize="sm" fontWeight="medium">
                  Balance Amount to Collect from Customer
                </Text>
              </HStack>

              {bookingData.isIncludesTollAndParking === "Yes" && (
                <Text fontSize="sm" color="green.600" fontWeight="semibold">
                  ✅ Toll and Parking Charges are Included
                </Text>
              )}

              <Text fontSize="xl" fontWeight="bold" color="primary.700">
                ₹ {bookingData.totalPayment + Number(tripDetails?.tollParkingCharge || 0)}
              </Text>
            </VStack>
          </Box>

          {/* Action Buttons */}
          <Button style={styles.submitButton} onPress={updateTripDetails} bg="#0D4715" mt={4}>
            {isWorkingApi ? <Loader color="white" /> : "Save"}
          </Button>
          <Button
            variant="outline"
            onPress={handleTripDetails}
            borderColor="#0D4715"
            _text={{ color: "#0D4715" }}
            style={[styles.submitButton, { marginVertical: 0 }]}
          >
            Back
          </Button>
        </VStack>
      </Box>
    </ScrollView>
  );
}
