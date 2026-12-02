import React, { useContext, useEffect, useState } from 'react';
import { ScrollView, View, Text, Image, TouchableOpacity } from 'react-native';
import { Box, VStack, Heading, Button, Divider } from 'native-base';
import Loader from './Loader';
import * as ImagePicker from 'expo-image-picker';
import AntDesign from '@expo/vector-icons/AntDesign';
import { EssentialValues } from '../../app/_layout';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import { styles } from '../../app/TablePageStyle';

export default function TripDocForm({ bookingId, handleTripDocs }) {
    const { data } = useContext(EssentialValues);
    const [completedTripData, setCompletedTripData] = useState({});
    const [isWorkingApi, setIsWorkingApi] = useState(false);

    // You might need to define or pass tripDetails and handleSubmit
    const tripDetails = completedTripData; // adjust as needed
    const token = data?.token;
    const API_BASEURL = process.env.EXPO_PUBLIC_API_BASEURL; // replace with actual

    const getImagesByType = (type) => {
        if (type === 'toll') return completedTripData.tollReceipts || [];
        if (type === 'parking') return completedTripData.parkingReceipts || [];
        if (type === 'other') return completedTripData.otherReceipts || [];
        return [];
    };

    function removeImg(uri, type) {
        console.log(uri, type);

        setCompletedTripData((prev) => {
            const updatedData = { ...prev };

            if (type === 'toll') {
                updatedData.tollReceipts = prev.tollReceipts?.filter((img) => img.uri !== uri) || [];
            } else if (type === 'parking') {
                updatedData.parkingReceipts = prev.parkingReceipts?.filter((img) => img.uri !== uri) || [];
            } else if (type === 'other') {
                updatedData.otherReceipts = prev.otherReceipts?.filter((img) => img.uri !== uri) || [];
            }

            return updatedData;
        });
    }

    async function upload(type) {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                quality: 0.7,
                allowsMultipleSelection: true,
            });

            if (!result.canceled && result.assets.length > 0) {
                setCompletedTripData((prev) => {
                    const updatedData = { ...prev };

                    if (type === 'toll') {
                        updatedData.tollReceipts = [...(prev.tollReceipts || []), ...result.assets];
                    } else if (type === 'parking') {
                        updatedData.parkingReceipts = [...(prev.parkingReceipts || []), ...result.assets];
                    } else if (type === 'other') {
                        updatedData.otherReceipts = [...(prev.otherReceipts || []), ...result.assets];
                    }

                    return updatedData;
                });
            }
        } catch (error) {
            console.error('Error picking image:', error);
        }
    }

    async function imgUploadtoServer(photo) {
        const photoUri = photo.uri;

        const data = new FormData();
        data.append('photo', {
            name: photo.fileName || `photo-${Date.now()}.jpg`,
            type: 'image/jpeg', // Or 'image/png' based on your photo type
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
    }

    const renderImages = (images, type) => (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
                {images.map((img, index) => (
                    <View
                        key={index}
                        style={{
                            position: 'relative',
                            marginRight: 10,
                            borderRadius: 8,
                            overflow: 'hidden',
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 1 },
                            shadowOpacity: 0.1,
                            shadowRadius: 2,
                            elevation: 2,
                        }}
                    >
                        <Image
                            source={{ uri: img.uri }}
                            style={{
                                width: 80,
                                height: 80,
                                borderRadius: 8,
                            }}
                        />
                        <TouchableOpacity
                            onPress={() => removeImg(img.uri, type)}
                            style={{
                                position: 'absolute',
                                top: 4,
                                right: 4,
                                backgroundColor: 'rgba(255,255,255,0.8)',
                                borderRadius: 20,
                                padding: 2,
                            }}
                        >
                            <AntDesign name="closecircle" size={16} color="red" />
                        </TouchableOpacity>
                    </View>
                ))}
            </View>
        </ScrollView>
    );

    const Section = ({ title, type }) => {
        const images = getImagesByType(type);
        return (
            <Box bg="white" p="4" shadow="2" mt="4">
                <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 8 }}>{title}</Text>
                <Button backgroundColor="#0D4715" onPress={() => upload(type)} size="sm" mb="2">
                    {title}
                </Button>
                {images.length > 0 && renderImages(images, type)}
            </Box>
        );
    };

    async function fetchTripCompletedData() {
        try {
            setIsWorkingApi(true);
            const res = await axios.get(`${API_BASEURL}/api/trip-complete/${bookingId}`, {
                headers: { Authorization: token }
            });
            setCompletedTripData(res.data);
        } catch (error) {
            console.log("Error fetching trip data:", error);
            setCompletedTripData({});
        } finally {
            setIsWorkingApi(false);
        }
    }

    async function updateTripCompletedData() {
        try {
            setIsWorkingApi(true);

            const updatedData = { ...completedTripData };

            // Helper to handle uploads
            const uploadImages = async (images) => {
                const uploads = await Promise.all(images.map(img => imgUploadtoServer(img)));
                console.log("uploads", uploads.map((file) => file));
                return uploads.map(res => res.files[0].filename);
            };
            // Toll Receipts
            if (completedTripData.tollReceipts?.length) {
                const notUploadedImgs = completedTripData.tollReceipts.filter((file) => file?.type === "image");
                const oldUploadedImgs = completedTripData.tollReceipts.filter((file) => !file?.type);
                if (notUploadedImgs.length) {
                    const uploadedImgs = await uploadImages(notUploadedImgs);
                    updatedData.tollReceipts = [...oldUploadedImgs, ...uploadedImgs];
                } else {
                    updatedData.tollReceipts = [...oldUploadedImgs];
                }
            }

            // Parking Receipts
            if (completedTripData.parkingReceipts?.length) {
                const notUploadedImgs = completedTripData.parkingReceipts.filter((file) => file?.type === "image");
                const oldUploadedImgs = completedTripData.parkingReceipts.filter((file) => !file?.type);
                if (notUploadedImgs.length) {
                    const uploadedImgs = await uploadImages(notUploadedImgs);
                    updatedData.parkingReceipts = [...oldUploadedImgs, ...uploadedImgs];
                } else {
                    updatedData.parkingReceipts = [...oldUploadedImgs];
                }
            }

            // Other Receipts
            if (completedTripData.otherReceipts?.length) {
                const notUploadedImgs = completedTripData.otherReceipts.filter((file) => file?.type === "image");
                const oldUploadedImgs = completedTripData.otherReceipts.filter((file) => !file?.type);
                if (notUploadedImgs.length) {
                    const uploadedImgs = await uploadImages(notUploadedImgs);
                    updatedData.otherReceipts = [...oldUploadedImgs, ...uploadedImgs];
                } else {
                    updatedData.otherReceipts = [...oldUploadedImgs];
                }
            }

            await axios.put(`${API_BASEURL}/api/trip-complete/${completedTripData._id}`, updatedData, {
                headers: { Authorization: token }
            });

            Toast.show({
                type: "success",
                text1: "Success",
                text2: "Trip Documents updated successfully"
            });

            handleTripDocs(); // Optional: check if it's defined

        } catch (error) {
            console.log("Error updating trip:", error.response.data.error);
        } finally {
            setIsWorkingApi(false);
        }
    }

    useEffect(() => {
        fetchTripCompletedData();
    }, [bookingId]);

    return (
        <ScrollView>
            <Box safeArea p="4" w="95%" maxW="500" alignSelf="center">
                <Heading size="lg" fontWeight="600" color="coolGray.800" textAlign="center" mb="4">
                    Trip Completion Details
                </Heading>

                <Section title="Upload Toll Receipts" type="toll" />
                <Section title="Upload Parking Receipts" type="parking" />
                <Section title="Upload Other Receipts" type="other" />

                <Divider my="5" />

                <VStack space={4}>
                    <Button
                        backgroundColor="#0D4715"
                        onPress={updateTripCompletedData}
                        isDisabled={!completedTripData?.tollReceipts?.length || !completedTripData?.parkingReceipts?.length ? true : false}
                        size="lg"
                        style={styles.submitButton}
                    >
                        {isWorkingApi ? (
                            <Loader color="white" />
                        ) : ['1', '2', '5'].includes(data.account) && tripDetails?._id ? (
                            'Submit'
                        ) : (
                            'Save'
                        )}
                    </Button>
                    <Button
                        style={[styles.submitButton, { marginVertical: 0 }]}
                        variant="outline"
                        borderColor="#0D4715"
                        _text={{ color: '#0D4715' }}
                        size="lg"
                        onPress={handleTripDocs}
                    >
                        Back
                    </Button>
                </VStack>
            </Box>
        </ScrollView>
    );
}
