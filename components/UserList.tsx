import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, StyleSheet, FlatList, ActivityIndicator
} from 'react-native';
import userApi, { User } from '@/api/userApi';
import { router } from "expo-router";
import SearchInput from "@/components/SeachInput";
import Container from "@/components/Container";
import Title from "@/components/Title";
import {Role} from "@/helpers/Role";
import {formatPhoneNumber, openWhatsApp} from "@/components/ChatWhatsapp";
import {Colors} from "@/constants/Colors";

const UserList = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [searchText, setSearchText] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const fetchUsers = useCallback(async () => {
        setIsLoading(true);
        try {
            const userList = await userApi.list(searchText);
            setUsers(userList);
        } catch (error) {
            setUsers([]);
        } finally {
            setIsLoading(false);
        }
    }, [searchText]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    return (
        <View style={{ flex: 1 }}>
            <Container>
                <Title>Daftar User</Title>
                <SearchInput
                    placeholder="Cari user..."
                    value={searchText}
                    onChangeText={setSearchText}
                />
            </Container>
            <FlatList
                data={users}
                keyExtractor={(item, i) => i.toString()}
                contentContainerStyle={{ paddingBottom: 120 }} // ganti dari style ke contentContainerStyle
                ListHeaderComponent={() => (
                    <View style={styles.tableHeader}>
                        <Text style={[styles.columnHeader, { width: "5%" }]}>No</Text>
                        <Text style={[styles.columnHeader, { width: "22%" }]}>Username</Text>
                        <Text style={[styles.columnHeader, { width: "15%" }]}>Role</Text>
                        <Text style={[styles.columnHeader, { width: "34%" }]}>Email</Text>
                        <Text style={[styles.columnHeader, { width: "25%" }]}>No.WA</Text>
                    </View>
                )}
                renderItem={({ item, index }) => (
                    isLoading ? (
                        <ActivityIndicator
                            size="large"
                            color={Colors.primary}
                            style={{ marginTop: 20 }}
                        />
                    ) : (
                        <View style={styles.row}>
                            <Text style={[styles.cell, { width: "5%" }]}>{index + 1}</Text>
                            <Text
                                style={[styles.cell, { width: "22%", color: Colors.blue }]}
                                onPress={() => router.push(`/user/${item.id}`)}
                            >
                                {item.username}
                            </Text>
                            <Text style={[styles.cell, { width: "15%" }]}>
                                {Role.display(item.role)}
                            </Text>
                            <Text style={[styles.cell, { width: "34%", textAlign: 'center' }]}>
                                {item.email}
                            </Text>
                            <Text
                                style={[styles.cell, { width: "25%", textAlign: 'center', color: Colors.blue }]}
                                onPress={() => openWhatsApp(item.phone_number)}
                            >
                                {formatPhoneNumber(item.phone_number)}
                            </Text>
                        </View>
                    )
                )}
            />
        </View>
    );
};


const styles = StyleSheet.create({
    userName: {
        fontSize: 16,
        fontWeight: 'bold',

    },
    userInfo: {
        fontSize: 14,
        marginBottom: 5,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 8,
    },
    cell: {
        fontSize: 10,
        textAlign: "center"
    },
    tableHeader: {
        flexDirection: "row",
        paddingBottom: 5,
    },
    columnHeader: {
        fontWeight: "600",
        fontSize: 11,
        textAlign: "center",
    },
});

export default UserList;
