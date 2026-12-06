import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import clinicBranchApi, { ClinicBranch } from '@/api/clinicBranch';
import SearchInput from "@/components/SeachInput";
import ActionButtons from "@/components/ActionButtons";
import {Colors} from "@/constants/Colors";
import Title from "@/components/Title";
import Container from "@/components/Container";
import CardList from "@/components/CardList";
import {useRouter} from "expo-router";
import Chip from "@/components/Chip";
import storage from "@/helpers/storage";

const ClinicBranchList = () => {
    const router = useRouter();
    const [clinicBranches, setClinicBranches] = useState<ClinicBranch[]>([]);
    const [searchText, setSearchText] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const fetchClinicBranches = useCallback(async () => {
        setIsLoading(true);
        try {
            const clinicBranches = await clinicBranchApi.list(searchText);
            setClinicBranches(clinicBranches);
        } catch (error) {
            setClinicBranches([]);
        } finally {
            setIsLoading(false);
        }
    }, [searchText]);

    useEffect(() => {
        fetchClinicBranches();
    }, [fetchClinicBranches]);

    const userProfile = storage.useProfileUser();

    const handleDelete = async (id: number) => {
        Alert.alert(
            "Konfirmasi",
            "Apakah Anda yakin ingin menghapus cabang ini?",
            [
                {
                    text: "Hapus",
                    onPress: async () => {
                        try {
                            await clinicBranchApi.destroy(id);
                            await fetchClinicBranches();
                            setSearchText('');
                        } catch (error: any) {
                            Alert.alert('Error', error?.response?.data?.message || 'Gagal menghapus cabang');
                        }
                    },
                    style: "destructive",
                },
                { text: "Batal", style: "cancel" },
            ]
        );
    };

    const handleEdit = (id: number) => {
        router.push(`/clinic-branch/${id}`);
    };

    const renderItem = ({ item }: { item: ClinicBranch }) => (
        <View>
            <Text style={styles.clinicName}>{item.name}</Text>
            <Text style={styles.clinicAddress}>{item.address}</Text>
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
            <Text style={styles.label}>Tipe Pembayaran</Text>
            <FlatList
                data={item.payment_types}
                renderItem={({ item }) => (
                    <Chip label={item.name} />
                )}
                style={styles.quotaLabel}
                horizontal
                showsHorizontalScrollIndicator={false}
            />
            {userProfile?.is_super_admin && (
                <ActionButtons onEdit={() => handleEdit(item.id)} onDelete={() => handleDelete(item.id)} />
            )}
        </View>
    );

    return (
        <Container>
            <Title>Daftar Cabang Klinik</Title>

            {/* SearchInput dengan debounce */}
            <SearchInput
                placeholder="Cari cabang klinik..."
                value={searchText}
                onChangeText={setSearchText} // Update searchText
            />

            {/* Daftar cabang klinik */}
            <CardList
                data={clinicBranches}
                renderItem={renderItem}
                emptyText="Data cabang klink tidak ada"
                isLoading={isLoading}
            />
        </Container>
    );
};

const styles = StyleSheet.create({
    clinicName: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    clinicAddress: {
        fontSize: 14,
        marginBottom: 12,
    },
    quotaTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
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

export default ClinicBranchList;
