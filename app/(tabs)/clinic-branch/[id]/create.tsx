import React, {useEffect, useState} from 'react';
import {StyleSheet, Alert, Platform, TouchableOpacity, View, Text, TouchableWithoutFeedback, Modal} from 'react-native';
import {useLocalSearchParams, useRouter} from 'expo-router';
import CustomTextInput from "@/components/CustomTextInput";
import Button from "@/components/Button";
import Card from "@/components/Card";
import Title from "@/components/Title";
import patientApi, {ArrivalTime, SaveFormPatient} from "@/api/patient";
import clinicBranchApi from "@/api/clinicBranch";
import Select, {SelectOption} from "@/components/Select";
import CustomDatePicker from "@/components/CustomDatePicker";
import dayjs from "dayjs";
import Ionicons from "react-native-vector-icons/Ionicons";
import {Colors} from "@/constants/Colors";
import * as Clipboard from "expo-clipboard";
import {StringFormat} from "expo-clipboard/src/Clipboard.types";
import {MaterialCommunityIcons} from "@expo/vector-icons";

const CreatePatientScreen = () => {
    const { id } = useLocalSearchParams();
    const parseId = parseInt(id as string);

    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [formErrors, setFormErrors] = useState<Partial<Record<keyof SaveFormPatient, string>>>({});

    const [paymentTypeOptions, setPaymentTypeOptions] = useState<Array<SelectOption<string>>>([]);
    const [clinicName, setClinicName] = useState<string>('');
    const [showFormModal, setShowFormModal] = useState(false);
    const [format, setFormat] = useState('');
    const [expanded, setExpanded] = useState(false);
    const [paymentTypes, setPaymentTypes] = useState<Array<string>>([]);

    const fetchClinicName = async () => {
        try {
            setIsLoading(true);
            const detailsClinicBranch = await clinicBranchApi.details(parseId);
            const paymentTypes = detailsClinicBranch.payment_types
                .filter(paymentType => paymentType.is_active)
                .map(paymentType => paymentType.name);

            setPaymentTypes(paymentTypes);
            setPaymentTypeOptions(paymentTypes.map((paymentType) => ({
                label: paymentType,
                value: paymentType,
            })));

            setClinicName(detailsClinicBranch.name);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchClinicName();
    }, []);


    const [formData, setFormData] = useState<SaveFormPatient>({
        age: 0,
        name: '',
        arrival_time: 'PAGI',
        inspection_date: dayjs().format('YYYY-MM-DD'),
        payment_type: '',
        phone_number: '62',
        clinic_id: parseId,
    });
    const [isLoadingCreatePatient, setIsLoadingCreatePatient] = useState(false);

    const handleCreatePatient = async () => {
        try {
            setIsLoadingCreatePatient(true);
            const response = await patientApi.create({
                format,
                clinic_id: parseId,
            });
            setShowFormModal(false);
            setFormat('');
            Alert.alert('Success', response.message);
            router.push(`/clinic-branch/${parseId}/patient`);
        } catch (error: any) {
            Alert.alert('Error', error?.response?.data?.message || 'Terjadi kesalahan saat membuat data pasien');
        } finally {
            setIsLoadingCreatePatient(false);
        }
    }
    const exampleFormat = `putri/25/081234567890/${dayjs(new Date()).format("DD-MM-YYYY")}/PAGI/BPJS`;

    const validateForm = () => {
        const errors: { [key: string]: string } = {};

        if (!formData.name || formData.name.length < 3) errors.name = 'Nama pasien minimal 3 karakter';
        if (!formData.phone_number || formData.phone_number.length < 10 || formData.phone_number.length > 15) errors.phone_number = 'Nomor WhatsApp harus 10-15 karakter';
        if (!formData.age || isNaN(Number(formData.age)) || Number(formData.age) < 15 || Number(formData.age) > 100) errors.age = 'Usia harus antara 15-100 tahun';
        if (!formData.arrival_time || !['PAGI', 'SIANG', 'SORE'].includes(formData.arrival_time)) errors.arrival_time = 'Silakan pilih waktu kedatangan';
        if (!formData.payment_type || formData.payment_type.length < 1) errors.payment_type = 'Silakan pilih jenis pembayaran';

        const today = dayjs().format('YYYY-MM-DD');
        const maxDate = dayjs().add(7, 'day').format('YYYY-MM-DD');
        const selectedDate = formData.inspection_date;

        if (!formData.inspection_date) {
            errors.inspection_date = 'Silakan pilih tanggal pemeriksaan';
        } else if (selectedDate < today || selectedDate > maxDate) {
            errors.inspection_date = 'Tanggal pemeriksaan harus dalam 7 hari ke depan';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };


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

    const handleSubmit = async () => {
        if (!validateForm()) return;
        setIsLoading(true);

        try {
            const response = await patientApi.createForm(formData);
            Alert.alert('Success', response.message);
            router.push(`/clinic-branch/${parseId}/patient`);
        } catch (error: any) {
            Alert.alert('Error',  error?.response?.data?.message || 'Terjadi kesalahan saat menyimpan data');
        } finally {
            setIsLoading(false);
        }
    };

    // Tanggal hari ini
    const today = dayjs().toDate();
    // Tanggal maksimum (7 hari ke depan)
    const maxDate = dayjs().toDate();
    maxDate.setDate(today.getDate() + 7);

    // Fungsi untuk menangani perubahan tanggal
    const handleDateChange = (value: string) => {
        setFormData({ ...formData, inspection_date: value });
    };

    return (
        <>
        <View style={styles.header}>
            {/* Left Arrow Icon */}
            <TouchableOpacity onPress={() => router.push(`/clinic-branch/${parseId}/patient`)} style={styles.icon}>
                <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>

            {/* Title (wrapped when long) */}
            <View style={styles.titleContainer}>
                <Text style={styles.title} numberOfLines={3}>{`Pasien ${clinicName}`}</Text>
            </View>

            {/* Tombol Paste */}
            <TouchableOpacity
                onPress={() => setShowFormModal(true)}>
                <MaterialCommunityIcons name="content-paste" size={24} color="white" />
            </TouchableOpacity>
        </View>
            <Card>
                <Title style={styles.input}>Buat Data Pasien</Title>

                <CustomTextInput
                    style={styles.input}
                    placeholder="Nama Pasien"
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    errorText={formErrors.name}
                    label="Nama Pasien"
                />

                <CustomTextInput
                    style={styles.input}
                    placeholder="No. Whatsapp Aktif"
                    value={formData.phone_number}
                    onChangeText={(text) => {
                        if (!text.startsWith("62")) {
                            text = "62";
                        } else {
                            text = "62" + text.substring(2).replace(/[^0-9]/g, "");
                        }
                        setFormData({ ...formData, phone_number: text });
                    }}
                    label="No. Whatsapp Aktif"
                    keyboardType="phone-pad"
                    errorText={formErrors.phone_number}
                />

                <CustomTextInput
                    style={styles.input}
                    placeholder="Usia (Tahun)"
                    keyboardType="numeric"
                    value={formData.age ? formData.age.toString() : ''}
                    onChangeText={(text) => setFormData({
                        ...formData,
                        age: text ? parseInt(text) || 0 : 0,
                    })}
                    errorText={formErrors.age}
                    label="Usia (Tahun)"
                />

                <CustomDatePicker
                    label="Pilih Tanggal Pemeriksaan"
                    value={formData.inspection_date}
                    onChange={handleDateChange}
                    minimumDate={today}
                    maximumDate={maxDate}
                    errorText={formErrors.inspection_date}
                />

                <Select
                    label="Pilih Waktu Kedatangan"
                    selectedValue={formData.arrival_time}
                    onValueChange={(itemValue) => setFormData({ ...formData, arrival_time: itemValue })}
                    options={arrivalTimeOptions}
                    errorText={formErrors.arrival_time}
                />

                <Select
                    label={"Pilih Jenis Pembayaran"}
                    selectedValue={formData.payment_type}
                    onValueChange={(itemValue) => setFormData({ ...formData, payment_type: itemValue })}
                    options={paymentTypeOptions}
                    errorText={formErrors.payment_type}
                    defaultSelectText={paymentTypeOptions.length > 0 ? 'Pilih' : 'Cari cabang klinik terlebih dahulu'}
                />

                <Button onPress={handleSubmit} isLoading={isLoading}>
                    Simpan
                </Button>
            </Card>


            <Modal animationType="slide" transparent={true} visible={showFormModal}>
                <TouchableWithoutFeedback onPress={() => setShowFormModal(false)}>
                    <View style={styles.modalContainer}>
                        <View style={[styles.modalContent, {
                            width: "95%"
                        }]}>
                            <Title style={{marginBottom: 10}}>Buat Data Pasien</Title>
                            <View style={{ position: "relative", width: "100%" }}>
                                {!format && (
                                    <Text style={{
                                        position: "absolute",
                                        top: "50%",
                                        left: 10,
                                        fontSize: 11, // Ukuran kecil hanya untuk placeholder
                                        color: "gray",
                                        width: "93%", // Pastikan placeholder tidak kepanjangan
                                        lineHeight: 16 // Jarak antar baris lebih nyaman dibaca
                                    }}>
                                        Nama/Usia/Nomor WhatsApp/Tanggal Pemeriksaan{"\n"}
                                        Waktu Kedatangan/Jenis Pembayaran
                                    </Text>
                                )}
                                <CustomTextInput
                                    value={format}
                                    onChangeText={(text) => setFormat(text)}
                                    label={"Masukan dengan format"}
                                    numberOfLines={3}
                                    multiline={true}
                                    style={{
                                        width: "100%",
                                        paddingRight: 40,
                                        height: 60,
                                        fontSize: 16 // Ukuran teks input tetap normal
                                    }}
                                />

                                {/* Tombol Paste */}
                                <TouchableOpacity
                                    onPress={async () => {
                                        const text = await Clipboard.getStringAsync({
                                            preferredFormat: StringFormat.PLAIN_TEXT,
                                        });
                                        setFormat(text);
                                    }}
                                    style={{ position: "absolute", right: 10, top: "52%", }}>
                                    <MaterialCommunityIcons name="content-paste" size={24} color={Colors.primary} />
                                </TouchableOpacity>
                            </View>

                            <Button onPress={handleCreatePatient} style={{ marginTop: 10 }} isLoading={isLoadingCreatePatient}>Simpan</Button>

                            <TouchableOpacity onPress={() => setExpanded(!expanded)} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 10 }}>
                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                    <MaterialCommunityIcons name="information" size={24} color={Colors.primary} style={{ marginRight: 8 }} />
                                    <Text style={{ fontWeight: "bold", fontSize: 16 }}>Panduan Format Input</Text>
                                </View>
                                <MaterialCommunityIcons name={expanded ? "chevron-up" : "chevron-down"} size={22} color={Colors.primary} />
                            </TouchableOpacity>
                            {expanded && (
                                <View style={styles.noteContainer}>
                                    <Text style={styles.noteItem}>• Gunakan '/' sebagai pemisah</Text>
                                    <Text style={styles.noteItem}>Contoh:</Text>
                                    <Text style={styles.noteItem}>{exampleFormat}</Text>
                                    <Text style={styles.noteItem}>• Nama Pasien: Minimal 3 karakter</Text>
                                    <Text style={styles.noteItem}>• Usia: Hanya angka</Text>
                                    <Text style={styles.noteItem}>• Nomor WhatsApp: Harus diawali dengan '62' atau '08'</Text>
                                    <Text style={styles.noteItem}>• Tanggal Pemeriksaan: Format DD-MM-YYYY</Text>
                                    <Text style={styles.noteItem}>• Waktu Kedatangan: Pilih antara PAGI, SIANG, atau SORE</Text>
                                    <Text style={styles.noteItem}>• Jenis Pembayaran: {paymentTypes.join(" atau ")}</Text>
                                    <Text style={styles.noteItem}>• Huruf besar atau kecil pada Waktu Kedatangan & Jenis Pembayaran tidak berpengaruh.</Text>
                                </View>
                            )}
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
    </>
    );
};

const styles = StyleSheet.create({
    input: { marginBottom: 10 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.primary,
        paddingVertical: 5,
        paddingHorizontal: 10,
    },
    title: {
        color: "white"
    },
    titleContainer: {
        flex: 1, // Allow title to take available space
        alignItems: 'center', // Center align text
    },
    icon: {
        padding: 5,
    },
    modalContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalContent: {
        backgroundColor: "white",
        padding: 20,
        borderRadius: 10,
        width: "90%",
    },
    noteContainer: {
        backgroundColor: "#f8f9fa",
        padding: 10,
        borderRadius: 5,
        marginBottom: 10,
    },
    noteItem: {
        fontSize: 14,
        color: "#333",
        marginBottom: 3,
    },
    guideList: {
        marginLeft: 0,
    },
});

export default CreatePatientScreen;
