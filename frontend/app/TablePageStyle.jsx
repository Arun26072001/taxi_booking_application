import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: {
        position: "relative",
    },
    cardTxt: {
        paddingVertical: 10
    },
    batch: {
        backgroundColor: "#67AE6E",
        color: "white",
        alignSelf: "flex-end",
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderTopRightRadius: 13,
        borderBottomLeftRadius: 13,
        position: "absolute",
        display: "flex",
        flexDirection: "row",
        gap: 10,
    },
    searchInput: {
        marginHorizontal: 15,
        borderRadius: 13,
        alignItems: "center",
        display: "flex",
        height: 50,
        backgroundColor: "white",
        color: "black"
    },
    IconStyle: {
        paddingTop: 15,
        paddingLeft: 12,
        paddingRight: 8,
        paddingBottom: 8,
        alignSelf: "flex-end",
        position: "absolute",
        bottom: 0,
        borderTopLeftRadius: "100%",
        borderBottomRightRadius: 13
    },
    noDataText: { marginTop: 20, textAlign: "center", fontSize: 16, color: "#888" },
    floatingButton: {
        position: "absolute",
        bottom: 20,
        right: 20,
        backgroundColor: "#67AE6E",
        borderRadius: 30,
        width: 60,
        height: 60,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
        zIndex: 1000,
    },
    inputStyle: {
        backgroundColor: "white",
        borderWidth: 1,
        borderColor: "#DBDBDB",
        borderRadius: 30,
        height: 55,
        paddingHorizontal: 15,
        fontSize: 16,
        color: "black"
    },
    pickerWrapperStyle: {
        backgroundColor: "white",
        borderColor: "#DBDBDB",
        // borderWidth: 1,
        color: "black",
        borderRadius: 30,
        height: 55,
        justifyContent: "center"
    },
    dateTimeInput: {
        borderWidth: 0,
        height: 55
    },
    pickerContainer: {
        backgroundColor: "white",
        borderColor: "#DBDBDB",
        borderWidth: 0.5,
        borderRadius: 30,
        height: 55,
        justifyContent: "center",
        color: "red"
    },
    selectorContainer: {
        backgroundColor: "white",
        justifyContent: "center",
        borderRadius: 30,
        borderCurve: "continuous",
        zIndex: 1000,
        color: "black"
    },
    placesContainer: {
        flexDirection: "row",
        alignSelf: "auto",
        gap: 2
    },
    place: {
        borderWidth: 1,
        borderColor: "#355F2E",
        padding: 10,
        borderRadius: 10,
        color: "#355F2E",
    },
    submitButton: {
        marginVertical: 10,
        borderRadius: 30,
        height: 55
    },
    inputWithButtonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
    },
    imageBox: {
        marginTop: 8,
        alignItems: "center",
    },
    imageLabel: {
        fontSize: 15,
        fontWeight: "bold",
        marginBottom: 5,
    },
    img: {
        width: 120,
        height: 100,
        resizeMode: "cover",
        borderRadius: 8,
    },
    iconBg: {
        backgroundColor: "#8ABFA3",
        padding: 10,
        borderRadius: 5
    },
    kmCard: {
        backgroundColor: "#f0f0f0",
        padding: 10,
        marginVertical: 1,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#ccc",
        alignItems: "center",
    },
    iconTxt: {
        fontSize: 20,
        fontWeight: 700
    },
    bookingItem: {
        width: '100%',
        marginBottom: 10,
        padding: 10,
        borderWidth: 1,
        borderRadius: 5,
        borderColor: '#ddd',
        backgroundColor: '#f9f9f9',
    },
    bookingDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'top',
        paddingVertical: 10
    },
    vehicleType: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    disabled: {
        backgroundColor: "#E4E0E1"
    },
    btnDisabled: {
        backgroundColor: "#B7B7B7"
    },
    tripType: {
        padding: 5,
        borderRadius: 5,
        textTransform: "uppercase"
    },
    tripText: {
        color: 'black',
        fontWeight: "bold",
    },
    horizontalLine: {
        borderBottomColor: "gray",
        borderBottomWidth: 1,
        paddingVertical: 4,

    },
    addSpaceLine: {
        flex: 1,
        paddingLeft: 6
    },
    tripInfo: {
        backgroundColor: "#006A67",
        padding: 5,
        borderRadius: 5,
        width: "45%",
        alignItems: "center"
    },
    tripInfoTxt: {
        // fontSize: 10,
        color: "white",
        fontWeight: 500
    },
    verticalLine: {
        width: 0,
        height: 40,
        borderRightWidth: 2, // Border width defines the thickness
        borderRightColor: "#7ED4AD", // Set line color
    },
    pickupNdDropText: {
        color: "gray",
        fontWeight: 500
    },
    placeText: {
        fontWeight: 600,
        color: "black"
    },
    actionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10
    }, leftAction: {
        backgroundColor: '#FCC737',
        height: "98%"
    },
    rightAction: {
        backgroundColor: '#F44336',
        height: "98%"
    },
    actionText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    centeredView: {
        flex: 1,
        justifyContent: "center",
    },
    modalView: {
        backgroundColor: "white",
        padding: 20,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 20,
        height: 55,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: '#ccc',
        marginVertical: 5
    },
    textInput: {
        flex: 1,
        fontSize: 16,
        color: 'black',
    },
    icon: {
        marginLeft: 8,
    },
})