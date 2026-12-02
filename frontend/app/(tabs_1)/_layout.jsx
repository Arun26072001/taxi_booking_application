import { Tabs } from "expo-router";
import { useContext } from "react";
import { EssentialValues } from "../_layout";
import { Platform, TouchableHighlight, StyleSheet, TouchableOpacity } from "react-native";

// icons font-family
import Entypo from '@expo/vector-icons/Entypo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { AntDesign } from "@expo/vector-icons";

export default function TabsLayout() {
  const { data, logout } = useContext(EssentialValues);

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarStyle: Platform.select({
          ios: { position: "absolute" },
          default: {},
        }),
        headerRight: () => (
          <TouchableHighlight
            onPress={async () => {
              console.log("logout pressed");
              await logout(); // Ensure logout is awaited if it's asynchronous
            }}
            underlayColor="#ddd"
            style={styles.touchableHighlight}
          >
            <FontAwesome6 name="arrow-right-from-bracket" size={25} color="#000" />
          </TouchableHighlight>
        ),
      }}
    >
      <Tabs.Screen
        name="Home"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <Entypo name="home" size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="Customers"
        options={{
          title: "Customers",
          tabBarIcon: ({ color }) => <FontAwesome6 name="users" size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="TripCompleted"
        options={({ route }) => ({
          title: "Trip Completed",
          tabBarIcon: ({ color }) => (
            <AntDesign name="checkcircle" size={24} color={color} />
          ),
          tabBarButton: (props) => {
            // Get params from the current route if needed
            const id = route?.params?.id;
            const isDisabled = !id;

            return (
              <TouchableOpacity {...props} disabled={isDisabled} style={{ opacity: isDisabled ? 0.4 : 1 }}>
                {props.children}
              </TouchableOpacity>
            );
          },
        })}
      />

      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ color }) => <MaterialIcons name="manage-history" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  touchableHighlight: {
    padding: 10,
  },
});