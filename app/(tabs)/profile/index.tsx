import React, {useEffect, useState} from "react";
import FragmentDashboard from "@/components/FragmentDashboard";
import {useRouter} from "expo-router";
import storage, {ProfileUser} from "@/helpers/storage";
import { View, StyleSheet, Text, FlatList} from "react-native";
import Container from "@/components/Container";
import {Role} from "@/helpers/Role";
import Chip from "@/components/Chip";
import userApi from "@/api/userApi";
import Button from "@/components/Button";

const ProfileScreen = ({ navigation }: any) => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const profileUser = storage.useProfileUser();
    const onLogout = async () => {
        try {
            setIsLoading(true);
            const token = await storage.getToken();
            await storage.logout();
            const login_log_id = profileUser?.login_log_id;
            if (login_log_id && token) {
                await userApi.logout(login_log_id, token);
            }
        } catch (error: any) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }

        return router.push('/');
    }
    return (
        <FragmentDashboard>
            <Container>
                <Text style={styles.header}>Profile</Text>
                <View style={styles.profileInfo}>
                    <Text style={styles.label}><Text style={styles.bold}>Username:</Text> {profileUser?.username}</Text>
                    <Text style={styles.label}><Text style={styles.bold}>No. WhatsApp:</Text> {profileUser?.phone_number}</Text>
                    <Text style={styles.label}><Text style={styles.bold}>Email:</Text> {profileUser?.email}</Text>
                    {profileUser?.role && (
                        <Text style={styles.label}><Text style={styles.bold}>Role:</Text> {Role.display(profileUser.role)}</Text>
                    )}
                    {profileUser?.clinic && (
                        <>
                            <Text style={styles.label}><Text style={styles.bold}>Nama Klinik:</Text> {profileUser.clinic.name}</Text>
                            <Text style={styles.label}><Text style={styles.bold}>Alamat Klinik:</Text> {profileUser.clinic.address}</Text>
                            <Text style={[styles.label, styles.bold]}>Tipe Pembayaran:</Text>
                            <FlatList
                                data={profileUser?.clinic.payment_types}
                                renderItem={({ item }) => (
                                    <Chip label={item.name} />
                                )}
                                style={styles.quotaLabel}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                            />
                        </>
                    )}
                </View>
                <Button onPress={onLogout} style={{backgroundColor: '#ff4444'}} isLoading={isLoading}>Logout</Button>
            </Container>
        </FragmentDashboard>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // padding: 20,
        // justifyContent: 'center',
        backgroundColor: '#f5f5f5',
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 20,
    },
    profileInfo: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        marginBottom: 10,
        lineHeight: 24,
    },
    bold: {
        fontWeight: 'bold',
    },
    quotaLabel: {
        fontSize: 14,
        marginBottom: 4,
    },
});

export default ProfileScreen;
