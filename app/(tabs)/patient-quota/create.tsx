import React, {useEffect, useState} from 'react';
import {Text, StyleSheet, Alert, View} from 'react-native';
import { useRouter } from 'expo-router';
import FragmentDashboard from '@/components/FragmentDashboard';
import patientApi from "@/api/patient";
import CustomTextInput from "@/components/CustomTextInput";
import QuotaInputRow from "@/components/QuotaInput";
import Button from "@/components/Button";
import Card from "@/components/Card";
import Title from "@/components/Title";
import {CreatePatientQuotaSettings} from "@/api/patient";
import dayjs from "dayjs";
import CustomDatePicker from "@/components/CustomDatePicker";
import clinicBranchApi, {ClinicBranch} from "@/api/clinicBranch";

const CreatePatientQuotaSettingsScreen = () => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

    const [formData, setFormData] = useState<CreatePatientQuotaSettings>({
        date: dayjs().format('YYYY-MM-DD'),
        evening_patient_quota: 0,
        afternoon_patient_quota: 0,
        morning_patient_quota: 0,
        clinic_name: '',
    });

    const validateForm = () => {
        const errors: { [key: string]: string } = {};

        if (!formData.clinic_name || formData.clinic_name.length < 3) {
            errors.name = 'Nama Klinik minimal 3 karakter';
        }
        if (!formData.date) {
            errors.address = 'Tanggal harus diisi';
        }
        if (formData.morning_patient_quota < 0) {
            errors.morning_patient_quota = 'Kuota pasien pagi harus kurang dari 0';
        }
        if (formData.afternoon_patient_quota < 0) {
            errors.afternoon_patient_quota = 'Kuota pasien siang harus kurang dari 0';
        }
        if (formData.evening_patient_quota < 0) {
            errors.evening_patient_quota = 'Kuota pasien sore harus kurang dari 0';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };
    const today = dayjs().toDate();
    const [selectedClinicBranch, setSelectedClinicBranch] = useState<string>('');

    const [optionsClinicBranch, setOptionsClinicBranch] = useState<string[]>([]);

    const [clinicBranches, setClinicBranches] = useState<Array<ClinicBranch>>([]);
    const fetchClinicBranch = async () => {
        setIsLoading(true);
        try {
            const response = await clinicBranchApi.list('');
            setClinicBranches(response);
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


    useEffect(() => {
        if (selectedClinicBranch) {
            const clinicBranch = clinicBranches.find((clinicBranch) => clinicBranch.name === selectedClinicBranch);
            if (clinicBranch) {
                setFormData({
                    ...formData,
                    morning_patient_quota: clinicBranch.morning_patient_quota,
                    afternoon_patient_quota: clinicBranch.afternoon_patient_quota,
                    evening_patient_quota: clinicBranch.evening_patient_quota
                });
                return;
            }
        }
        setFormData({
            ...formData,
            morning_patient_quota: 0,
            afternoon_patient_quota: 0,
            evening_patient_quota: 0
        });
    }, [selectedClinicBranch]);

    const handleSubmit = async () => {
        if (!validateForm()) return;
        setIsLoading(true);

        try {
            const response = await patientApi.createQuotaSettings(formData);
            Alert.alert('Success', response.message);
            router.push('/patient-quota');
        } catch (error: any) {
            Alert.alert('Error', error?.response?.data?.message || 'Terjadi kesalahan saat buat data');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <FragmentDashboard>
            <Card>
                    <Title>Buat Riwayat Kuota Pasien</Title>
                    <Text></Text>
                    {/* Input Nama Klinik */}
                    <CustomTextInput
                        placeholder="Cari nama klinik"
                        value={formData.clinic_name}
                        onSelectOption={setSelectedClinicBranch}
                        label="Cari cabang klinik"
                        options={optionsClinicBranch}
                        onChangeText={(value) => setFormData({ ...formData, clinic_name: value })}

                    />

                    {/* Input Tanggal */}
                    <CustomDatePicker
                        label="Pilih Tanggal"
                        value={formData.date}
                        onChange={(text) => setFormData({ ...formData, date: text })}
                        minimumDate={today}
                        errorText={formErrors.date}
                    />

                    <QuotaInputRow
                        onMorningQuotaChange={(value) => setFormData({ ...formData, morning_patient_quota: value })}
                        onAfternoonQuotaChange={(value) => setFormData({ ...formData, afternoon_patient_quota: value })}
                        onEveningQuotaChange={(value) => setFormData({ ...formData, evening_patient_quota: value })}
                        errors={{
                            morning: formErrors.morning_patient_quota,
                            afternoon: formErrors.afternoon_patient_quota,
                            evening: formErrors.evening_patient_quota,
                        }}
                        editable={Boolean(selectedClinicBranch)}
                        afternoonQuota={selectedClinicBranch ? formData.afternoon_patient_quota : undefined}
                        eveningQuota={selectedClinicBranch ? formData.evening_patient_quota : undefined}
                        morningQuota={selectedClinicBranch ? formData.morning_patient_quota : undefined}
                    />
                <Button onPress={handleSubmit} isLoading={isLoading}>
                    Simpan
                </Button>
            </Card>
        </FragmentDashboard>
    );
};

export default CreatePatientQuotaSettingsScreen;
