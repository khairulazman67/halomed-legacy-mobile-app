import React, { useEffect, useState } from 'react';
import {Text, StyleSheet, View, TouchableOpacity, Platform, Alert} from 'react-native';
import patientApi, { I_PatientList } from '@/api/patient';
import SearchInput from "@/components/SeachInput";
import { Colors } from "@/constants/Colors";
import Title from "@/components/Title";
import Container from "@/components/Container";
import CardList from "@/components/CardList";
import { router, useRouter } from "expo-router";
import { Format } from "@/helpers/Format";
import ActionButtons from "@/components/ActionButtons";
import PatientInformation from "@/components/PatientInformation";
import DateTimePicker from '@react-native-community/datetimepicker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import dayjs from "dayjs";
import CustomDateRangePicker from "@/components/DateRangePicker";
import Button from "@/components/Button";
import Icon from "react-native-vector-icons/FontAwesome";
import {useProfileUser} from "@/helpers/storage";
import CustomTextInput from "@/components/CustomTextInput";
import clinicBranchApi from "@/api/clinicBranch";

const PatientList = () => {
    const router = useRouter();
    const [patients, setPatients] = useState<I_PatientList[]>([]);
    const [searchText, setSearchText] = useState('');
    const [page, setPage] = useState(1);
    const [isShowMore, setIsShowMore] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingDownload, setIsLoadingDownload] = useState(false);
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [showFilterDate, setShowFilterDate] = useState(false);
    const limit = 5;
    const [searchClinicName, setSearchClinicName] = useState('');

    const [selectedClinicBranch, setSelectedClinicBranch] = useState<string>('');
    const profileUser = useProfileUser();

    const fetchPatients = async (state?: 'page') => {
        setIsLoading(true);
        try {
            const dataPatients = await patientApi.list({
                search: searchText,
                page,
                limit,
                start_date: startDate ? dayjs(startDate).format("YYYY-MM-DD") : null,
                end_date: endDate ? dayjs(endDate).format("YYYY-MM-DD") : null,
                clinic_name: selectedClinicBranch
            });
            let newPatients = dataPatients.items;
            if (state === 'page') {
                newPatients = [...patients, ...newPatients];
            }

            setPatients(newPatients);
            setIsShowMore(dataPatients.is_show_more);
        } catch (error) {
            setPatients([]);
            setIsShowMore(false);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        setPage(1);
        fetchPatients();
        setPatients([]);
    }, [searchText, selectedClinicBranch, startDate, endDate]);

    useEffect(() => {
        fetchPatients();
    }, []);

    const onLoadMore = async () => {
        if (isLoading) return;
        setPage((page) => page + 1);
        await fetchPatients('page');
    };

    const downloadExcel = async () => {
        if (isLoadingDownload) return;

        if (!selectedClinicBranch) {
            Alert.alert('Error', 'Pilih cabang klinik terlebih dahulu');
            return;
        }

        if (!startDate || !endDate) {
            Alert.alert('Error', 'Pilih tanggal terlebih dahulu');
            return;
        }

        setIsLoadingDownload(true);
        try {
            // Konversi respons ke blob
            const responseFile = await patientApi.downloadExcel({
                start_date: dayjs(startDate).format("YYYY-MM-DD"),
                end_date: dayjs(endDate).format("YYYY-MM-DD"),
                search: searchText,
                clinic_name: selectedClinicBranch,
            });

            // Simpan file ke direktori perangkat

            const fileUri = FileSystem.documentDirectory + responseFile.filename;
            const base64Data = await blobToBase64(responseFile.blob);
            await FileSystem.writeAsStringAsync(fileUri, base64Data, {
                encoding: FileSystem.EncodingType.Base64,
            });
            setIsLoadingDownload(false);
            // Buka dialog sharing untuk membagikan file
            await Sharing.shareAsync(fileUri, {
                mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                dialogTitle: 'Unduh Data Pasien',
            });
        } catch (error) {
            setIsLoadingDownload(false);
            console.error(error);
            Alert.alert('Error', 'Gagal mengunduh file Excel');
        }
    };

    const blobToBase64 = (blob: Blob): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64data = reader.result as string;
                resolve(base64data.split(',')[1]); // Hapus prefix `data:*/*;base64,`
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    };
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
        if (searchClinicName == '') {
            setSelectedClinicBranch('');
        }
        if (optionsClinicBranch.length === 0) {
            fetchClinicBranch();
        }
    }, [searchClinicName]);

    const patientItem = ({ item }: { item: I_PatientList }) => (
        <>
            <Text style={styles.patientName}>{item.name}</Text>
            {item.clinic_name && (
                <Text style={styles.patientInfo}>Klinik: {item.clinic_name}</Text>
            )}
            <Text style={styles.patientInfo}>
                Status: {item.status}
            </Text>
            {item.reschedule_date ? (
                <>
                    <Text style={styles.patientInfo}>
                        Tanggal Reschedule:
                    </Text>
                    <Text style={styles.infoInspectionDate}>
                        {Format.inspectionDate(item.reschedule_date, item.arrival_time)}
                    </Text>
                </>
            ) : (
                <>
                    <Text style={styles.patientInfo}>
                        Tanggal Pemeriksaan:
                    </Text>
                    <Text style={styles.infoInspectionDate}>
                        {Format.inspectionDate(item.inspection_date, item.arrival_time)}
                    </Text>
                </>
            )}
            <Text style={styles.patientInfo}>
                Nomor Antrian: <Text style={{ color: Colors.primary, fontWeight: 'bold' }}>{item.queue_number}</Text>
            </Text>
            <PatientInformation information={item.information} />
            <ActionButtons onEdit={() => router.push(`/patient/${item.id}`)} onDetail={() => router.push(`/patient/${item.id}/details`)} />
        </>
    );

    return (
        <Container>
            <Title>Daftar Pasien</Title>

            {/* SearchInput dengan debounce */}
            <SearchInput
                placeholder="Cari pasien..."
                value={searchText}
                onChangeText={setSearchText}
                debounceTime={350}
            />

            {/* Date Pickers */}
            <View style={styles.container}>
                <Button
                    style={styles.datePickerButton}
                    onPress={() => setShowFilterDate(true)}
                >
                    <Icon name="calendar" size={16} color="#fff" style={styles.icon} />
                    <Text style={styles.datePickerText}>
                        {startDate && endDate
                            ? ` ${dayjs(startDate).format("DD-MM-YYYY")} - ${dayjs(endDate).format("DD-MM-YYYY")}`
                            : " Filter Tanggal"}
                    </Text>
                </Button>

                {profileUser?.is_super_admin && (
                    <Button style={styles.downloadButton} onPress={downloadExcel} isLoading={isLoadingDownload}>
                        <Icon name="file-excel-o" size={16} color="#fff" style={styles.icon} />
                    </Button>
                )}
            </View>

            {/* Custom Date Range Picker */}
            {showFilterDate && (
                <CustomDateRangePicker
                    onDateRangeSelected={(start, end) => {
                        setStartDate(start);
                        setEndDate(end);
                    }}
                    onClose={() => {
                        setShowFilterDate(false);
                    }}
                />
            )}
            {profileUser?.role != 'clinic_admin' && (
                <CustomTextInput
                    placeholder="Cari cabang klinik"
                    value={searchClinicName}
                    onSelectOption={setSelectedClinicBranch}
                    label="Cari cabang klinik"
                    options={optionsClinicBranch}
                    onChangeText={setSearchClinicName}
                />
            )}

            {/* Daftar pasien */}
            <CardList
                data={patients}
                renderItem={patientItem}
                emptyText="Data pasien tidak ada"
                isLoading={isLoading}
                hasMoreData={isShowMore}
                onLoadMore={onLoadMore}
            />
        </Container>
    );
};

const styles = StyleSheet.create({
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
    datePickerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 16,
    },
    datePickerText: {
        fontSize: 16,
        color: '#fff',
        marginLeft: 5,
    },
    container: {
        alignItems: "center",
        padding: 10,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    datePickerButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.primary,
        borderRadius: 8,
        marginBottom: 10,
    },
    icon: {
        marginRight: 5,
    },
    downloadButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.primary,
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 8,
    },
});

export default PatientList;
