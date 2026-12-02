import { View, Text, TextInput } from 'react-native'
import React from 'react'
import { Button } from 'native-base';
import { styles } from '../app/TablePageStyle';

export default function InputModel({ type, dataObj, changeData, addData }) {
    return (
        <View style={styles.centeredView}>
            <View style={styles.modalView}>
                <Text style={{ textAlign: "start", padding: 5, fontWeight: "bold" }}>{type}</Text>
                <TextInput keyboardType='number-pad' style={styles.inputStyle} value={dataObj?.[type]} onChangeText={(text) => changeData(text, type)} />
                <Button backgroundColor={"#0D4715"} style={styles.submitButton} isDisabled={dataObj?.[type] ? false : true} onPress={() => {
                    addData(type === "startingKm" ? "start" : "close")
                    // handleAddKm(type === "StartingKm" ? "start" : "close")
                }}>
                    {dataObj._id ? "Update" : "Add"}
                </Button>
            </View>
        </View>
    )
}
