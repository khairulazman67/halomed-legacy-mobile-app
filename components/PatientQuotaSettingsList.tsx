import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import {Colors} from "@/constants/Colors";
import Title from "@/components/Title";
import Container from "@/components/Container";
import CardList from "@/components/CardList";
import CustomTextInput from "@/components/CustomTextInput";
import patientApi, { I_PatientQuotaSettingsList} from "@/api/patient";
import clinicBranchApi from "@/api/clinicBranch";
import {Format} from "@/helpers/Format";

const PatientQuotaSettingsList = () => {
    const [searchClinicName, setSearchClinicName] = useState('');
    const [patientQuota, setPatientQuota] = useState<I_PatientQuotaSettingsList[]>([]);
    const [isShowMore, setIsShowMore] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [page, setPage] = useState(1);

    const limit = 5;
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
        if (optionsClinicBranch.length === 0) {
            fetchClinicBranch();
        }
    }, [optionsClinicBranch]);

    const fetchPatientQuotaSettings = useCallback(async () => {
        setIsLoading(true);
        try {
            const patientQuotaSettings = await patientApi.quotaSettingsList({
                page,
                limit,
                search: searchClinicName,
            });
            setPatientQuota(prevQuota => page === 1 ? patientQuotaSettings.items : [...prevQuota, ...patientQuotaSettings.items]);
            setIsShowMore(patientQuotaSettings.is_show_more);
        } catch (error) {
            setPatientQuota([]);
        } finally {
            setIsLoading(false);
        }
    }, [page, searchClinicName]);

    useEffect(() => {
        fetchPatientQuotaSettings();
    }, [fetchPatientQuotaSettings]);

    const handleSelectClinicBranch = (branch: string) => {
        setSearchClinicName(branch);
        setPage(1); // Reset page to 1 when a new branch is selected
    };

    const onLoadMore = async () => {
        if (isLoading || !isShowMore) return;
        setPage(prevPage => prevPage + 1);
    };

    const patientQuotaItem = ({ item }: { item: I_PatientQuotaSettingsList }) => (
        <View>
            <Text style={styles.clinicName}>{item.clinic_name}</Text>
            <Text>
                Tanggal: <Text style={{fontWeight: 'bold'}}>{Format.date(item.date)}</Text>
            </Text>
            <Text style={styles.quotaTitle}>Jumlah Kuota Pasien</Text>
            <View style={styles.quotaContainer}>
                <View style={styles.quotaItem}>
                    <Text style={styles.quotaLabel}>Pagi</Text>
                    <Text style={styles.quotaValue}>{item.morning_patient_quota}</Text>
                </View>
                <View style={styles.quotaItem}>
                    <Text style={styles.quotaLabel}>Siang</Text>
                    <Text style={styles.quotaValue}>{item.afternoon_patient_quota}</Text>
                </View>
                <View style={styles.quotaItem}>
                    <Text style={styles.quotaLabel}>Sore</Text>
                    <Text style={styles.quotaValue}>{item.evening_patient_quota}</Text>
                </View>
            </View>
        </View>
    );

    return (
        <Container>
            <Title>Daftar Riwayat Kuota Pasien</Title>
            <Text></Text>
            <CustomTextInput
                placeholder="Cari nama klinik"
                value={searchClinicName}
                onSelectOption={handleSelectClinicBranch}
                label="Cari cabang klinik"
                options={optionsClinicBranch}
                onChangeText={setSearchClinicName}
            />

            <CardList
                data={patientQuota}
                renderItem={patientQuotaItem}
                emptyText="Data riwayat kuota pasien tidak ada"
                isLoading={isLoading}
                hasMoreData={isShowMore}
                onLoadMore={onLoadMore}
            />
        </Container>
    );
};

const styles = StyleSheet.create({
    clinicName: {
        fontSize: 18,
        marginBottom: 8,
    },
    clinicAddress: {
        fontSize: 14,
        marginBottom: 12,
    },
    quotaTitle: {
        fontSize: 16,
        color: '#333',
        marginBottom: 8,
        marginTop: 8
    },
    quotaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    quotaItem: {
        alignItems: 'center',
    },
    quotaLabel: {
        fontSize: 14,
        marginBottom: 4,
    },
    quotaValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    label: {
        marginTop: 8,
        marginBottom: 8,
    }
});

export default PatientQuotaSettingsList;
