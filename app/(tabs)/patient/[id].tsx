import React, { useEffect, useState } from 'react';
import {StyleSheet, Alert, Platform, Text, ActivityIndicator, View, TouchableOpacity, ScrollView} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import FragmentDashboard from '@/components/FragmentDashboard';
import Button from "@/components/Button";
import Card from "@/components/Card";
import patientApi, {ArrivalTime, DetailsPatient, I_PatientInformation, UpdatePatient} from "@/api/patient";
import Select, { SelectOption } from "@/components/Select";
import CustomDatePicker from "@/components/CustomDatePicker";
import dayjs from "dayjs";
import {Colors} from "@/constants/Colors";
import {useProfileUser} from "@/helpers/storage";
import {Format} from "@/helpers/Format";
import Ionicons from "react-native-vector-icons/Ionicons";
import CustomTextInput from "@/components/CustomTextInput";
import Icon from "react-native-vector-icons/FontAwesome";

const EditPatientScreen = () => {
    const { id } = useLocalSearchParams();
    const parseId = parseInt(id as string);

    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [formErrors, setFormErrors] = useState<Partial<Record<keyof UpdatePatient, string>>>({});

    const [detailsPatient, setDetailsPatient] = useState<DetailsPatient>({
        payment_type: '',
        clinic_name: '',
        clinic_address: '',
        name: '',
        phone_number: '',
        inspection_date: '',
        reschedule_date: '',
        queue_number: 0,
        age: 0,
        arrival_time: 'PAGI',
        information: 'NOT_CHECKED',
        status: 'Belum diperiksa',
        clinic_id: 0,
        reschedule_arrival_time: null,
    });

    const [informationOptions, setInformationOptions] = useState<Array<SelectOption<I_PatientInformation>> >([
        { label: 'Sudah Diperiksa', value: 'CHECKED' },
        { label: 'Tidak Hadir', value: 'NOT_PRESENT' },
    ]);


    const profileUser = useProfileUser();

    // Fetch patient data by ID
    const fetchPatientData = async () => {
        setIsLoading(true);
        try {

            const response = await patientApi.details(parseId);
            if (response.information === 'NOT_CHECKED') {
                setInformationOptions([
                    { label: 'Sudah Diperiksa', value: 'CHECKED' },
                    { label: 'Tidak Hadir', value: 'NOT_PRESENT' },
                    { label: 'Belum Diperiksa', value: 'NOT_CHECKED' },
                ]);
            } else if (response.information === 'RESCHEDULED') {
                setInformationOptions([
                    { label: 'Sudah Diperiksa', value: 'CHECKED' },
                    { label: 'Tidak Hadir', value: 'NOT_PRESENT' },
                    { label: 'Belum Diperiksa', value: 'NOT_CHECKED' },
                    { label: 'Reschedule', value: 'RESCHEDULED' },
                ]);
            }

            setDetailsPatient(response);
        } catch (error: any) {
            Alert.alert('Error', error?.response?.data?.message || 'Terjadi kesalahan saat mengambil data pasien');
        } finally {
            setIsLoading(false);
        }
    };
    useEffect(() => {

        fetchPatientData();
    }, [parseId]);



    const handleSubmit = async () => {
        if (!validateForm()) return;
        setIsLoading(true);

        try {
            const response = await patientApi.update(parseId, detailsPatient);
            Alert.alert('Success', response.message);
            router.push(`/clinic-branch/${detailsPatient.clinic_id}/patient`);
        } catch (error: any) {
            Alert.alert('Error', error?.response?.data?.message || 'Terjadi kesalahan saat menyimpan data');
        } finally {
            setIsLoading(false);
        }
    };

    const validateForm = () => {
        const errors: { [key: string]: string } = {};

         if (detailsPatient.reschedule_date) {
            const today = dayjs().format('YYYY-MM-DD');
            const maxDate = dayjs().add(7, 'day').format('YYYY-MM-DD');
            const selectedDate = detailsPatient.reschedule_date;

            if (selectedDate < today || selectedDate > maxDate) {
                errors.reschedule_date = 'Tanggal reschedule harus dalam 7 hari ke depan';
            }
        }

        if (detailsPatient.name.length < 3) errors.clinic_name = 'Silakan cari cabang klinik';
        if (!detailsPatient.name || detailsPatient.name.length < 3) errors.name = 'Nama pasien minimal 3 karakter';
        if (!detailsPatient.phone_number || detailsPatient.phone_number.length < 10 || detailsPatient.phone_number.length > 15) errors.phone_number = 'Nomor WhatsApp harus 10-15 karakter';
        if (!detailsPatient.age || isNaN(Number(detailsPatient.age)) || Number(detailsPatient.age) < 15 || Number(detailsPatient.age) > 100) errors.age = 'Usia harus antara 15-100 tahun';
        if (!detailsPatient.arrival_time || !['PAGI', 'SIANG', 'SORE'].includes(detailsPatient.arrival_time)) errors.arrival_time = 'Silakan pilih waktu kedatangan';
        if (!detailsPatient.payment_type || detailsPatient.payment_type.length < 1) errors.payment_type = 'Silakan pilih jenis pembayaran';

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleDateChange = (value: string) => {
        setDetailsPatient({ ...detailsPatient, reschedule_date: value });
    };

    const today = dayjs().toDate();
    const maxDate = dayjs().toDate();
    maxDate.setDate(today.getDate() + 7);

    const arrivalTimeOptions: Array<SelectOption<ArrivalTime>> = [
        {
            'label': 'PAGI',
            'value': 'PAGI',
        },
        {
            'label': 'SIANG',
            'value': 'SIANG',
        },
        {
            'label': 'SORE',
            'value': 'SORE',
        }
    ];

    const handleDeletePatient = async () => {
        Alert.alert(
            "Konfirmasi",
            "Apakah Anda yakin ingin menghapus data pasien ini?",
            [
                {
                    text: "Ya, Hapus",
                    onPress: async () => {
                        try {
                            setIsLoading(true);
                            await patientApi.destroy(parseId);
                            Alert.alert("Sukses", "Data pasien berhasil dihapus");
                        } catch (error: any) {
                            Alert.alert('Error', error?.response?.data?.message || 'Terjadi kesalahan saat menghapus data');
                        } finally {
                            setIsLoading(false);
                        }
                    }
                },
                {
                    text: "Batal",
                    style: "cancel"
                },
            ]
        );
    };

    return (
        <FragmentDashboard>
            {isLoading ?  <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View> : detailsPatient.name && (
               <ScrollView contentContainerStyle={{ paddingBottom: 55 }}>
                   <View style={styles.header}>
                       {/* Left Arrow Icon */}
                       <TouchableOpacity onPress={() => {
                           router.push(`/clinic-branch/${detailsPatient.clinic_id}/patient`);
                       }} style={styles.icon}>
                           <Ionicons name="arrow-back" size={24} color="white" />
                       </TouchableOpacity>

                       {/* Title (wrapped when long) */}
                       <View style={styles.titleContainer}>
                           <Text style={styles.title} numberOfLines={3}>Edit Data Pasien</Text>
                       </View>
                   </View>
                   <Card>
                       <Text style={styles.patientInfo}>
                           Tanggal Pemeriksaan:
                       </Text>
                       <Text style={detailsPatient.reschedule_date ? styles.infoInspectionDateSchedule : styles.infoInspectionDate}>
                           {Format.inspectionDate(detailsPatient.inspection_date, detailsPatient.arrival_time)}
                       </Text>
                       {!profileUser?.clinic && (
                          <>
                              <Text style={styles.patientInfo}>Klinik: {detailsPatient.clinic_name}</Text>
                              <Text style={styles.patientInfo}>Alamat Klinik: {detailsPatient.clinic_address}</Text>
                          </>
                       )}
                       <CustomTextInput
                           style={styles.input}
                           placeholder="Nama Pasien"
                           value={detailsPatient.name}
                           onChangeText={(text) => setDetailsPatient({ ...detailsPatient, name: text })}
                           errorText={formErrors.name}
                           label="Nama Pasien"
                       />

                       <CustomTextInput
                           style={styles.input}
                           placeholder="Nomor WhatsApp"
                           value={detailsPatient.phone_number}
                           onChangeText={(text) => {
                               if (!text.startsWith("62")) {
                                   text = "62";
                               } else {
                                   text = "62" + text.substring(2).replace(/[^0-9]/g, "");
                               }
                               setDetailsPatient({ ...detailsPatient, phone_number: text });
                           }}
                           label="Nomor WhatsApp"
                           keyboardType="phone-pad"
                           errorText={formErrors.phone_number}
                       />

                       <CustomTextInput
                           style={styles.input}
                           placeholder="Usia (Tahun)"
                           keyboardType="numeric"
                           value={detailsPatient.age ? detailsPatient.age.toString() : ''}
                           onChangeText={(text) => setDetailsPatient({
                               ...detailsPatient,
                               age: text ? parseInt(text) || 0 : 0,
                           })}
                           errorText={formErrors.age}
                           label="Usia (Tahun)"
                       />

                       <CustomDatePicker
                           label="Pilih Tanggal Reschedule"
                           value={detailsPatient.reschedule_date || ''}
                           onChange={handleDateChange}
                           minimumDate={today}
                           maximumDate={maxDate}
                           errorText={formErrors.reschedule_date}
                       />

                       <Select
                           label="Pilih Reschedule Waktu Kedatangan"
                           selectedValue={detailsPatient.reschedule_arrival_time}
                           onValueChange={(itemValue) => setDetailsPatient({ ...detailsPatient, reschedule_arrival_time: itemValue })}
                           options={arrivalTimeOptions}
                           errorText={formErrors.reschedule_arrival_time}
                       />

                       {(profileUser?.is_clinic_admin || profileUser?.is_super_admin) && (
                           <Select
                               label="Keterangan"
                               selectedValue={detailsPatient.information}
                               onValueChange={(itemValue) => setDetailsPatient({ ...detailsPatient, information: itemValue })}
                               options={informationOptions}
                               errorText={formErrors.information}
                           />
                       )}

                       <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                           <View style={{ flex: profileUser?.is_super_admin ? 0.7 : 1 }}>
                               <Button onPress={handleSubmit} isLoading={isLoading}>
                                   Simpan
                               </Button>
                           </View>
                           {profileUser?.is_super_admin && (
                               <View style={{ flex: 0.3, marginLeft: 10 }}>
                                   <Button onPress={handleDeletePatient} isLoading={isLoading} style={{ backgroundColor: '#FF5722' }}>
                                       Hapus
                                   </Button>
                               </View>
                           )}
                       </View>
                   </Card>
               </ScrollView>
            )}
        </FragmentDashboard>
    );
};

const styles = StyleSheet.create({
    input: { marginBottom: 10 },
    patientName: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    patientInfo: {
        fontSize: 14,
        marginBottom: 4,
    },
    infoInspectionDate: {
        fontWeight: 'bold',
        marginBottom: 4,
    },
    infoInspectionDateSchedule: {
        textDecorationLine: 'line-through',
        marginBottom: 4,
    },
    rescheduleDate: {
        fontWeight: 'bold',
        marginBottom: 4,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.primary,
        paddingVertical: 5,
        paddingHorizontal: 10,
        marginBottom: 10,
    },
    icon: {
        padding: 5,
    },
    title: {
        color: "white",
        fontSize: 18,
    },
    titleContainer: {
        flex: 1, // Allow title to take available space
        alignItems: 'center', // Center align text
    },
});

export default EditPatientScreen;
