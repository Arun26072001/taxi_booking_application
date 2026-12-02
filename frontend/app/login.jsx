import React, { useContext, useEffect, useState } from "react";
import { Box, Heading, VStack, FormControl, Input, Button, ScrollView, Spinner, KeyboardAvoidingView } from "native-base";

import { StyleSheet, View, TextInput, SafeAreaView, TouchableWithoutFeedback, Platform, Keyboard } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { EssentialValues } from "./_layout";
import Ionicons from '@expo/vector-icons/Ionicons';

const Login = () => {
  const { loginUser, isLoading } = useContext(EssentialValues);
  const router = useRouter();
  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });
  const [show, setShow] = useState(false);

  //add credentials in loginData obj
  function updateLoginData(value, name) {
    setLoginData((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  useEffect(() => {
    // to redirect, if user is already loggedIn
    const performLogin = async () => {
      const token = await AsyncStorage.getItem("token") || "";
      const account = await AsyncStorage.getItem("account") || "";
      if (token) {
        if (account === 2) {
          router.replace("/(tabs_1)/Home");
        } else if (account === 3) {
          router.replace("/(tabs_2)/Home");
        } else if (account === 4) {
          router.replace("/(tabs_3)/Home");
        }
        else {
          router.replace("/(tabs)/Home");
        }
      }
    };
    performLogin();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, alignItems: "center" }}
        >
          <View style={styles.headerStyle} >
            <Heading size="2xl" fontWeight="600" color="white">
              Welcome
            </Heading>
            <Heading mt="1" color="white" fontWeight="medium" size="xs">
              Sign in to continue!
            </Heading>
          </View>
          <Box safeArea p="2" w="100%" maxW="300">
            <VStack space={3} mt="5">
              <FormControl isRequired>
                <FormControl.Label>Email ID</FormControl.Label>
                <TextInput
                  placeholder="Email"
                  value={loginData.email}
                  placeholderTextColor={"gray"}
                  onChangeText={(value) => updateLoginData(value, 'email')}
                  style={styles.inputStyle}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </FormControl>

              <FormControl isRequired>
                <FormControl.Label>Password</FormControl.Label>
                <View style={{ flexDirection: "row", alignItems: "center", borderColor: "#DBDBDB", borderWidth: 1, borderRadius: 30, height: 55, paddingHorizontal: 15 }}>
                  <TextInput
                    placeholder="Password"
                    placeholderTextColor={"gray"}
                    value={loginData.password}
                    onChangeText={(value) => updateLoginData(value, 'password')}
                    secureTextEntry={!show}
                    style={{ flex: 1, fontSize: 16, color: "black" }}
                  />
                  <Ionicons
                    name={show ? "eye" : "eye-off"}
                    size={24}
                    color="gray"
                    onPress={() => setShow(!show)}
                    style={{ marginLeft: 10 }}
                  />
                </View>
              </FormControl>

              <Button
                style={{ borderRadius: 30, marginVertical: 20, height: 55 }}
                backgroundColor={"#0D4715"}
                onPress={() => loginUser(loginData)}
              >
                {isLoading ? <Spinner color={"white"} size={"lg"} /> : "Login"}
              </Button>
            </VStack>
          </Box>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    backgroundColor: "#fff",
  },
  headerStyle: {
    backgroundColor: "#0D4715",
    width: "100%",
    paddingVertical: 50,
    paddingHorizontal: 20,
    borderBottomRightRadius: 70
  },
  inputStyle: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#DBDBDB",
    borderRadius: 30,
    height: 55,
    paddingHorizontal: 15,
    fontSize: 16
  },
});

export default Login;
