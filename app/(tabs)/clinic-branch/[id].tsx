import React, {useEffect, useState} from 'react';
import {Text, StyleSheet, Alert, View, ScrollView} from 'react-native';
import {useLocalSearchParams, useRouter} from 'expo-router';
import FragmentDashboard from '@/components/FragmentDashboard';
import clinicBranchApi, {ClinicBranch, SaveClinicBranch} from '@/api/clinicBranch';
import CustomTextInput from "@/components/CustomTextInput";
import QuotaInputRow from "@/components/QuotaInput";
import Button from "@/components/Button";
import Card from "@/components/Card";
import Title from "@/components/Title";
import PaymentTypeInput from "@/components/PaymentTypeInput";

const EditClinicBranchScreen = () => {
    const { id } = useLocalSearchParams();
    const parseId = parseInt(id as string);
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const [additionalPaymentTypes, setAdditionalPaymentTypes] = useState<string>('');
    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

    const [formData, setFormData] = useState<SaveClinicBranch>({
        id: parseId,
        name: '',
        address: '',
        evening_patient_quota: 0,
        afternoon_patient_quota: 0,
        morning_patient_quota: 0,
        payment_types: [],
    });

    const fetchUser = async () => {
        setIsLoading(true);
        try {
            const clinicBranch = await clinicBranchApi.details(parseId);
            setFormData(clinicBranch);
        } catch (error: any) {
            Alert.alert('Error',  error?.response?.data?.message || 'Gagal mengambil data cabang klinik');
            router.push('/clinic-branch');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUser();
    }, []);

    const validateForm = () => {
        const errors: { [key: string]: string } = {};

        if (!formData.name || formData.name.length < 3) {
            errors.name = 'Nama Klinik minimal 3 karakter';
        }
            if (!formData.address || formData.address.length < 10) {
            errors.address = 'Alamat minimal 10 karakter';
        }
        if (formData.morning_patient_quota < 0) {
            errors.morning_patient_quota = 'Kuota pasien pagi harus kurang dari 0';
        }
        if (formData.afternoon_patient_quota < 0) {
            errors.afternoon_patient_quota = 'Kuota pasien siang harus kurangdari 0';
        }
        if (formData.evening_patient_quota < 0) {
            errors.evening_patient_quota = 'Kuota pasien sore harus lebih kurang dari 0';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;
        setIsLoading(true);

        try {
            const paymentTypes = additionalPaymentTypes ? [...formData.payment_types, {
                name: additionalPaymentTypes,
                is_active: true,
            }] : formData.payment_types;
            const response = await clinicBranchApi.update(parseId, {
                ...formData,
                payment_types: paymentTypes,
            });
            Alert.alert('Success', response.message);
            router.push('/clinic-branch');
        } catch (error: any) {
            Alert.alert('Error', error?.response?.data?.message || 'Terjadi kesalahan saat buat data');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <FragmentDashboard>
            <Card>
                    <Title>Edit Cabang Klinik</Title>
                    {/* Input Nama Klinik */}
                    <CustomTextInput
                        style={styles.input}
                        placeholder="Nama Klinik"
                        value={formData.name}
                        onChangeText={(text) => setFormData({ ...formData, name: text })}
                        errorText={formErrors.name}
                        label="Nama Klinik"
                    />

                    {/* Input Alamat */}
                    <CustomTextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Alamat"
                        value={formData.address}
                        onChangeText={(text) => setFormData({ ...formData, address: text })}
                        multiline={true}
                        numberOfLines={4}
                        errorText={formErrors.address}
                        label="Alamat"
                    />

                    <QuotaInputRow
                        morningQuota={formData.morning_patient_quota}
                        afternoonQuota={formData.afternoon_patient_quota}
                        eveningQuota={formData.evening_patient_quota}
                        onMorningQuotaChange={(value) => setFormData({ ...formData, morning_patient_quota: value })}
                        onAfternoonQuotaChange={(value) => setFormData({ ...formData, afternoon_patient_quota: value })}
                        onEveningQuotaChange={(value) => setFormData({ ...formData, evening_patient_quota: value })}
                        errors={{
                            morning: formErrors.morning_patient_quota,
                            afternoon: formErrors.afternoon_patient_quota,
                            evening: formErrors.evening_patient_quota,
                        }}
                        editable={true}
                    />

                    <PaymentTypeInput
                        selectedPayments={formData.payment_types}
                        onChange={(types) => setFormData({ ...formData, payment_types: types })}
                        errorText={formErrors.payment_types}
                        additionalPaymentType={additionalPaymentTypes}
                        setAdditionalPaymentType={setAdditionalPaymentTypes}
                    />
                <View style={{ marginBottom: 10 }} />
                <Button onPress={handleSubmit} isLoading={isLoading}>
                    Simpan
                </Button>
            </Card>
        </FragmentDashboard>
    );
};

const styles = StyleSheet.create({
    input: { marginBottom: 10 },
    textArea: { height: 100, textAlignVertical: 'top' },
});

export default EditClinicBranchScreen;
