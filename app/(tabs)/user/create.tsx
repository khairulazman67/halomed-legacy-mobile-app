import React, {useEffect, useState} from 'react';
import {
    View, Text, StyleSheet, Alert,
} from 'react-native';
import userApi, { User } from '@/api/userApi';
import { useRouter} from "expo-router";
import FragmentDashboard from "@/components/FragmentDashboard";
import CustomTextInput from "@/components/CustomTextInput";
import Button from "@/components/Button";
import Title from "@/components/Title";
import Card from "@/components/Card";
import Select from "@/components/Select";
import {Role} from "@/helpers/Role";
import clinicBranchApi from "@/api/clinicBranch";

const CreateUserScreen = () => {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();


    const [formErrors, setFormErrors] = useState<Partial<Record<keyof User, string>>>({});

    const [formData, setFormData] = useState<User>({
        username: '',
        email: '',
        phone_number: '62',
        password: '',
        role: 'central_admin',
        clinic_name: null,
    });

    const [optionsClinicBranch, setOptionsClinicBranch] = useState<string[]>([]);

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

        if (!formData.password || formData.password.length < 6) {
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
        setIsLoading(true);
        try {
            const response = await userApi.create(formData);

            Alert.alert('Success', response.message);
            router.push('/dashboard');
        } catch (error: any) {
            Alert.alert('Error', error?.response?.data?.message || 'Terjadi kesalahan saat buat data');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <FragmentDashboard>
            <Card>
                    <Title>Create User</Title>
                    <CustomTextInput
                        style={styles.input}
                        placeholder="Username"
                        value={formData.username}
                        onChangeText={(text) => setFormData({ ...formData, username: text })}
                        label="Username"
                        errorText={formErrors.username}
                    />

                    <CustomTextInput
                        style={styles.input}
                        placeholder="Password"
                        value={formData.password ?? ''}
                        onChangeText={(text) => setFormData({ ...formData, password: text })}
                        secureTextEntry
                        label="Password"
                        errorText={formErrors.password}
                    />

                    <CustomTextInput
                        style={styles.input}
                        placeholder="Email"
                        value={formData.email}
                        onChangeText={(text) => setFormData({ ...formData, email: text })}
                        keyboardType="email-address"
                        textContentType="emailAddress"
                        label="Email"
                        errorText={formErrors.email}
                    />

                    <CustomTextInput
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
                        label="No. Whatsapp Aktif"
                        keyboardType="phone-pad"
                        errorText={formErrors.phone_number}
                    />

                <Select
                    label="Role"
                    selectedValue={formData.role}
                    onValueChange={(itemValue) => setFormData({ ...formData, role: itemValue })}
                    options={Role.options()}
                    errorText={formErrors.role}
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
                <Button onPress={handleSubmit} isLoading={isLoading}>
                    Simpan
                </Button>
            </Card>
        </FragmentDashboard>
    );
};


const styles = StyleSheet.create({
    input: { marginBottom: 10 },
});



export default CreateUserScreen;
