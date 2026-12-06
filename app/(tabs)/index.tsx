import React, { useEffect, useState, useCallback } from "react";
import {
    StyleSheet,
    Alert,
    Image,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView, Text, View,
} from "react-native";
import login, { DeviceInformation } from "@/api/login";
import storage from "@/helpers/storage";
import { useRouter } from "expo-router";
import * as Device from 'expo-device';
import * as Localization from 'expo-localization';
import * as Application from 'expo-application';
import userApi from "@/api/userApi";
import CustomTextInput from "@/components/CustomTextInput";
import { Colors } from "@/constants/Colors";
import Button from "@/components/Button";
import Checkbox from "expo-checkbox";

const LoginScreen = () => {
    const router = useRouter();
    const [username, setUsername] = useState<string>( '');
    const [password, setPassword] = useState<string>('');
    const [isRememberMe, setIsRememberMe] = useState<boolean>(true);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const getDeviceId = useCallback(async () => {
        if (Device.brand === 'Apple') {
            return Application.getIosIdForVendorAsync(); // iOS
        } else {
            return Application.getAndroidId(); // Android
        }
    }, []);

    const checkToken = useCallback(async () => {
        const value = await storage.getToken();
        if (value) {
            try {
                const user = await userApi.detailProfile();
                await storage.setUser(user);
                router.push('/patient');
            } catch (error: any) {
                console.error(error);
                await storage.logout();
            }
        }
    }, [router]);

    const handleLogin = useCallback(async () => {
        // Validasi input
        if (!username.trim() || !password.trim()) {
            Alert.alert('Error', 'Username dan Password harus diisi.');
            return;
        }

        if (username.trim().length < 1 || password.trim().length < 1) {
            Alert.alert('Error', 'Username dan Password minimal 1 karakter.');
            return;
        }

        setIsLoading(true);
        try {
            const deviceInformation: DeviceInformation = {
                device_id: await getDeviceId() ?? '',
                brand: Device.brand,
                model: Device.modelName,
                os: Device.osName,
                os_version: Device.osVersion,
                app_version: Application.nativeApplicationVersion,
                build_number: Application.nativeBuildVersion,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                language: Localization.getLocales()[0]?.languageTag || 'en-US',
                screen_width: Dimensions.get('window').width,
                screen_height: Dimensions.get('window').height,
            };

            const data = await login({
                username,
                password,
                is_remember_me: isRememberMe,
                device_information: deviceInformation,
            });

            await storage.setToken(data.token);
            await storage.setUser(data.profile);
            const clinic_id = data.profile.clinic?.id;
            if (isRememberMe) {
                await storage.setRememberMe({ username, password });
            } else {
                await storage.deleteRememberMe();
            }
            if (clinic_id) {
                router.push(`/clinic-branch/${clinic_id}/patient`);
            } else {
                router.push('/patient');
            }
        } catch (error: any) {
            Alert.alert('Error', error?.response?.data?.message ?? 'Terjadi kesalahan');
        } finally {
            setIsLoading(false);
        }
    }, [username, password, getDeviceId, router,  isRememberMe]);

    const handleRememberMe = async () => {
        const auth = await storage.getRememberMe();

        if (auth) {
            const { username, password } = auth;
            setUsername(username);
            setPassword(password);
        }
    };

    useEffect(() => {
        checkToken();
        handleRememberMe();
    }, []);

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.container}
            >
                <Image
                    source={require('@/assets/images/logo.png')}
                    style={styles.logo}
                />
                <CustomTextInput
                    label="Username"
                    style={styles.input}
                    placeholder="Username"
                    value={username}
                    onChangeText={setUsername}
                />
                <CustomTextInput
                    label="Password"
                    style={styles.input}
                    placeholder="Password"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                    <Checkbox value={isRememberMe} color={Colors.primary} onTouchStart={() => setIsRememberMe(!isRememberMe)} />
                    <Text style={{ marginLeft: 8 }} onPress={() => setIsRememberMe(!isRememberMe)}>Remember Me</Text>
                </View>
                <Button onPress={handleLogin} isLoading={isLoading}>
                    Login
                </Button>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 16,
    },
    logo: {
        alignSelf: 'center',
        width: 150,
        height: 150,
        resizeMode: 'contain',
        marginBottom: 32,
    },
    input: {
        height: 40,
        borderWidth: 1,
        marginBottom: 16,
        paddingHorizontal: 8,
        borderRadius: 4,
    },
    button: {
        backgroundColor: Colors.primary,
        padding: 12,
        borderRadius: 4,
        alignItems: 'center',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default LoginScreen;
