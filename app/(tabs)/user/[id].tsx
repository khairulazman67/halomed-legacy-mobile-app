import React, {useState, useEffect, useCallback, useRef} from 'react';
import {
    View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, TextInput, Modal, Platform, KeyboardAvoidingView
} from 'react-native';
import userApi, { User } from '@/api/userApi';
import {useLocalSearchParams, useRouter} from "expo-router";
import FragmentDashboard from "@/components/FragmentDashboard";
import CustomTextInput from "@/components/CustomTextInput";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Select from "@/components/Select";
import {Role} from "@/helpers/Role";
import Ionicons from "react-native-vector-icons/Ionicons";
import {Colors} from "@/constants/Colors";
import storage from "@/helpers/storage";
import clinicBranchApi from "@/api/clinicBranch";

const EditUserScreen = () => {
    const { id } = useLocalSearchParams();
    const router = useRouter();


    const [isLoading, setIsLoading] = useState(false);

    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
    const profileUser = storage.useProfileUser();

    const [formData, setFormData] = useState<User>({
        clinic_name: null,
        username: '',
        email: '',
        phone_number: '',
        password: undefined,
        role: 'clinic_admin',
    });
    const [optionsClinicBranch, setOptionsClinicBranch] = useState<string[]>([]);

    const fetchUser = async () => {
        setIsLoading(true);
        try {
            const user = await userApi.details(parseInt(id as string));
            setFormData({
                id: user.id,
                clinic_name: user.clinic_name,
                username: user.username,
                email: user.email,
                phone_number: user.phone_number,
                password: user.password,
                role: user.role,
            });
        } catch (error: any) {
            Alert.alert('Error',  error?.response?.data?.message || 'Gagal mengambil data user');
            router.push('/dashboard');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchClinicBranch = async () => {
        setIsLoading(true);
        try {
            const response = await clinicBranchApi.list('');
            setOptionsClinicBranch(response.map((clinicBranch) => clinicBranch.name));
        } catch (error: any) {
            Alert.alert('Error', error?.response?.data?.message || 'Terjadi kesalahan saat ambil data cabang klinik');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUser();
        fetchClinicBranch();
    }, []);

    const validateForm = () => {
        const errors: { [key: string]: string } = {};

        if (!formData.username || formData.username.length < 3) {
            errors.username = 'Username minimal 3 karakter';
        }
        if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
            errors.email = 'Format email tidak valid';
        }
        if (!formData.phone_number || formData.phone_number.length < 10) {
            errors.phone_number = 'Nomor whatsapp minimal 10 karakter';
        }
        if (formData.password && formData.password.length < 6) {
            errors.password = 'Password minimal 6 karakter';
        }
        if (!['super_admin', 'central_admin', 'clinic_admin'].includes(formData.role)) {
            errors.role = 'Role tidak valid';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        try {
            const response = await userApi.update(parseInt(id as string), formData);

            Alert.alert('Success', response.message);
            router.push('/dashboard');
        } catch (error: any) {
            Alert.alert('Error', error?.response?.data?.message || 'Terjadi kesalahan saat menyimpan data');
        }
    };

    const handleDelete = async () => {
        Alert.alert(
            "Konfirmasi",
            `Apakah Anda yakin ingin menghapus ${formData.username}?`,
            [
                {
                    text: "Ya, Hapus",
                    onPress: async () => {
                        try {
                            const response = await userApi.destroy(formData.id as number);
                            Alert.alert('Success', response.message);
                            return router.push('/dashboard');
                        } catch (error) {
                            Alert.alert('Error', 'Gagal menghapus user');
                        }
                    },
                    style: "destructive"
                },
                { text: "Batal", style: "cancel" },
            ]
        );
    }


    return (
        <FragmentDashboard>
                    <View style={styles.header}>
                        {/* Left Arrow Icon */}
                        <TouchableOpacity onPress={() => {
                            router.push(`/dashboard`);
                        }} style={styles.icon}>
                            <Ionicons name="arrow-back" size={24} color="white" />
                        </TouchableOpacity>

                        {/* Title (wrapped when long) */}
                        <View style={styles.titleContainer}>
                            <Text style={styles.title} numberOfLines={3}>Edit Data User</Text>
                        </View>
                    </View>
                    <Card>

                        <CustomTextInput
                            label="Username"
                            style={styles.input}
                            placeholder="Username"
                            value={formData.username}
                            onChangeText={(text) => setFormData({ ...formData, username: text })}
                            errorText={formErrors.username}
                        />

                        <CustomTextInput
                            label="Password"
                            style={styles.input}
                            placeholder="Password"
                            value={formData.password ?? ''}
                            onChangeText={(text) => setFormData({ ...formData, password: text })}
                            secureTextEntry
                            errorText={formErrors.password}
                        />

                        <CustomTextInput
                            label="Email"
                            style={styles.input}
                            placeholder="Email"
                            value={formData.email}
                            onChangeText={(text) => setFormData({ ...formData, email: text })}
                            keyboardType="email-address"
                            textContentType="emailAddress"
                            errorText={formErrors.email}
                        />

                        <CustomTextInput
                            label="No. Whatsapp Aktif"
                            style={styles.input}
                            placeholder="Nomor Telepon"
                            value={formData.phone_number}
                            onChangeText={(text) => {
                                if (!text.startsWith("62")) {
                                    text = "62";
                                } else {
                                    text = "62" + text.substring(2).replace(/[^0-9]/g, ""); // Hapus non-angka setelah +62
                                }
                                setFormData({ ...formData, phone_number: text });
                            }}
                            keyboardType="phone-pad"
                            errorText={formErrors.phone_number}

                        />

                        {formData.role === 'clinic_admin' && (
                            <CustomTextInput
                                style={styles.input}
                                placeholder="Cari cabang klinik"
                                value={formData.clinic_name || ''}
                                onChangeText={(text) => setFormData({ ...formData, clinic_name: text })}
                                label="Cari cabang klinik"
                                errorText={formErrors.clinic_name}
                                options={optionsClinicBranch}
                                isPopUp={true}
                            />
                        )}
                        <Select
                            label="Role"
                            selectedValue={formData.role}
                            onValueChange={(itemValue) => setFormData({ ...formData, role: itemValue })}
                            options={Role.options()}
                            errorText={formErrors.role}
                        />
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <View style={{ flex: profileUser?.is_super_admin ? 0.7 : 1 }}>
                                <Button onPress={handleSubmit} isLoading={isLoading}>
                                    Simpan
                                </Button>
                            </View>
                            {profileUser?.is_super_admin && (
                                <View style={{ flex: 0.3, marginLeft: 10 }}>
                                    <Button onPress={handleDelete} isLoading={isLoading} style={{ backgroundColor: '#FF5722' }}>
                                        Hapus
                                    </Button>
                                </View>
                            )}
                        </View>
                    </Card>
                </FragmentDashboard>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.primary,
        paddingVertical: 5,
        paddingHorizontal: 10,
    },
    icon: {
        padding: 5,
    },
    title: {
        color: "white"
    },
    titleContainer: {
        flex: 1, // Allow title to take available space
        alignItems: 'center', // Center align text
    },
    input: { marginBottom: 10 },
});


export default EditUserScreen;
