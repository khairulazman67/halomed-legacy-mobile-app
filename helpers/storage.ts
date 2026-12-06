import AsyncStorage from "@react-native-async-storage/async-storage";
import {Profile} from "@/api/userApi";
import {useEffect, useState} from "react";

export interface ProfileUser extends Profile {
    is_super_admin: boolean;
    is_central_admin: boolean;
    is_clinic_admin: boolean;
}

const setToken = async (token: string): Promise<void> => {
    await AsyncStorage.setItem('token', token);
}

const getToken = async (): Promise<string | null> => {
    return await AsyncStorage.getItem('token');
}

export const useProfileUser = (): ProfileUser | null => {
    const [profile, setProfile] = useState<ProfileUser | null>(null);

    const getProfileUser = async () => {
        const data = await AsyncStorage.getItem("user");

        if (!data) {
            setProfile(null);
            return;
        }

        const dataUser: Profile = JSON.parse(data);

        setProfile({
            ...dataUser,
            is_super_admin: dataUser.role === "super_admin",
            is_central_admin: dataUser.role === "central_admin",
            is_clinic_admin: dataUser.role === "clinic_admin",
        });
    };
    useEffect(() => {
        getProfileUser();
    }, []);

    return profile;
};

const setUser = async (data: Profile): Promise<void> => {
    await AsyncStorage.setItem('user', JSON.stringify(data));
}

const logout = async (): Promise<void> => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
}

export interface Auth {
    username: string;
    password: string;
}
const setRememberMe = async (auth: Auth): Promise<void> => {
    await AsyncStorage.setItem('auth', JSON.stringify(auth));
}

const getRememberMe = async (): Promise<Auth | null> => {
    const data = await AsyncStorage.getItem('auth');
    if (!data) {
        return null;
    }

    return JSON.parse(data);
}

const deleteRememberMe = async (): Promise<void> => {
    await AsyncStorage.removeItem('auth');
}

export default {
    setToken,
    getToken,
    useProfileUser,
    setUser,
    logout,
    setRememberMe,
    getRememberMe,
    deleteRememberMe,
};

