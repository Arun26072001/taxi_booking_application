import { Box, Button } from 'native-base';
import React from 'react';
import { Alert, Modal, StyleSheet, Text, View, SafeAreaView, ScrollView, Image } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function CommonModal({ customerData, isView, handleViewCusData }) {

    const renderData = (data) => {
        if (!data || typeof data !== 'object') return null;
    
        return Object.entries(data).map(([key, value]) => {
            if (['_id', '__v', 'bookingId'].includes(key)) return null;
    
            const formattedKey = key.charAt(0).toUpperCase() + key.slice(1);
            const imageKeys = ['tollReceipts', 'parkingReceipts', 'otherReceipts', 'startingKmImg', 'closingKmImg', 'tripDoc'];
            const isImageKey = imageKeys.includes(key);
    
            // Handle nested object (non-array)
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                return (
                    <View key={key} style={{ marginBottom: 10 }}>
                        <Text style={styles.subHeader}>{formattedKey}:</Text>
                        {renderData(value)}
                    </View>
                );
            }
    
            // Handle array of image URLs
            if (Array.isArray(value) && isImageKey) {
                return (
                    <View key={key} style={{ marginBottom: 10 }}>
                        <Text style={styles.subHeader}>{formattedKey}:</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                            {value.map((uri, idx) => (
                                <Image
                                    key={`${key}-${idx}`}
                                    source={{ uri }}
                                    style={styles.img}
                                    resizeMode="contain"
                                />
                            ))}
                        </View>
                    </View>
                );
            }
    
            // Render single image or text
            return (
                <View key={key} style={styles.tableRow}>
                    <Text style={[styles.tableCell, { fontWeight: 'bold', textAlign: 'center' }]}>{formattedKey}</Text>
                    {isImageKey && typeof value === 'string' ? (
                        <Image source={{ uri: value }} style={styles.img} resizeMode="contain" />
                    ) : (
                        <Text style={styles.tableCell}>{String(value)}</Text>
                    )}
                </View>
            );
        });
    };    

    return (
        <SafeAreaProvider>
            <SafeAreaView style={styles.centeredView}>
                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={isView}
                    onRequestClose={() => {
                        // Alert.alert('Modal has been closed.');
                        handleViewCusData()
                    }}
                >
                    <View style={styles.centeredView}>
                        <View style={styles.modalView}>
                            <Text style={styles.tableTitle}>Customer Data</Text>
                            <ScrollView style={{ width: "100%" }}>
                                <View style={styles.table}>
                                    <View style={styles.tableRowHeader}>
                                        <Text style={[styles.tableCell, styles.tableHeaderCell]}>Field</Text>
                                        <Text style={[styles.tableCell, styles.tableHeaderCell]}>Value</Text>
                                    </View>
                                    {renderData(customerData)}
                                </View>
                            </ScrollView>
                            <Button onPress={handleViewCusData} backgroundColor={"#0D4715"} style={{ marginTop: 10 }}>Close</Button>
                        </View>
                    </View>
                </Modal>
            </SafeAreaView>
        </SafeAreaProvider >
    );
}

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)', // Add a dim background
        // width: "100%"
    },
    modalView: {
        margin: 20,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        width: '90%',
    },
    table: {
        borderWidth: 1,
        borderColor: '#ddd',
        width: '500px',
        marginTop: 10,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
        // width:"100%"
    },
    tableRowHeader: {
        flexDirection: 'row',
        backgroundColor: '#f0f0f0',
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
    },
    tableCell: {
        flex: 1,
        padding: 10,
        textAlign: 'center',
        borderRightWidth: 1,
        borderRightColor: '#ddd',
    },
    tableHeaderCell: {
        fontWeight: 'bold',
        backgroundColor: '#e0e0e0',
    },
    tableTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    subHeader: {
        fontWeight: 'bold',
        fontSize: 16,
        marginVertical: 5,
        // textAlign: "center"
    },
});
