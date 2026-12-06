import React, { useEffect, useState } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, FlatList, SafeAreaView, Keyboard
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useRouter, usePathname } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { Provider } from 'react-native-paper';
import storage from "@/helpers/storage";

interface FragmentDashboardProps {
    children: React.ReactNode;
    onAddPress?: () => void;
}

const FragmentDashboard: React.FC<FragmentDashboardProps> = ({ children, onAddPress }) => {
    const router = useRouter();
    const pathname = usePathname();
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);

    useEffect(() => {
        const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
            setKeyboardVisible(true);
        });
        const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
            setKeyboardVisible(false);
        });

        return () => {
            keyboardDidShowListener.remove();
            keyboardDidHideListener.remove();
        };
    }, []);

    const isActivePath = (paths: string[]) => paths.some(path => pathname.startsWith(path));

    const activePathUsers = ['/dashboard', '/user/'];
    const activePathClinicBranch = ['/clinic-branch'];
    const activePathPatient = ['/patient'];
    const activePathPatientQuota = ['/patient-quota'];

    const isActivePathUser = isActivePath(activePathUsers);
    const isActivePathClinicBranch = isActivePath(activePathClinicBranch);
    const isActivePathPatientQuota = isActivePath(activePathPatientQuota);
    const isActivePathPatient = !isActivePathPatientQuota && isActivePath(activePathPatient);

    const userProfile = storage.useProfileUser();

    return (
        <Provider>
            <SafeAreaView style={styles.wrapper}>
                {children}
                {/*<FlatList*/}
                {/*    data={[{ key: 'content' }]} // Data dummy untuk merender satu item*/}
                {/*    renderItem={() => (*/}
                {/*        <View style={styles.content}>*/}
                {/*            */}
                {/*        </View>*/}
                {/*    )}*/}
                {/*/>*/}

                {/* Bottom Navigation Bar, akan disembunyikan saat keyboard terbuka */}
                {!isKeyboardVisible && (
                    <View style={styles.container}>
                        {/* Ikon User */}
                        {userProfile?.is_super_admin && (
                            <TouchableOpacity
                                style={styles.iconContainer}
                                onPress={() => router.push('/dashboard')}
                            >
                                <Icon
                                    name="user"
                                    size={24}
                                    color={isActivePathUser ? Colors.primary : '#4CAF50'}
                                />
                                <Text style={[styles.iconText, isActivePathUser && styles.activeText]}>
                                    User
                                </Text>
                            </TouchableOpacity>
                        )}

                        {/* Ikon Pasien */}
                        <TouchableOpacity
                            style={styles.iconContainer}
                            onPress={() => {
                                const clinicId = userProfile?.clinic?.id;

                                if (clinicId) {
                                    router.push(`/clinic-branch/${clinicId}/patient`);
                                    return;
                                }
                                router.push('/patient');
                            }}
                        >
                            <Icon
                                name="heartbeat"
                                size={24}
                                color={isActivePathPatient ? Colors.primary : '#FF5722'}
                            />
                            <Text style={[styles.iconText, isActivePathPatient && styles.activeText]}>
                                Pasien
                            </Text>
                        </TouchableOpacity>

                        {/* Ikon Cabang Klinik */}
                        {(userProfile?.is_super_admin || userProfile?.is_central_admin) && (
                            <TouchableOpacity
                                style={styles.iconContainer}
                                onPress={() => router.push('/clinic-branch')}
                            >
                                <Icon
                                    name="hospital-o"
                                    size={24}
                                    color={isActivePathClinicBranch ? Colors.primary : '#2196F3'}
                                />
                                <Text style={[styles.iconText, isActivePathClinicBranch && styles.activeText]}>
                                    Cabang Klinik
                                </Text>
                            </TouchableOpacity>
                        )}

                        {/* Ikon Kuota Pasien */}
                        {(userProfile?.is_super_admin || userProfile?.is_central_admin) && (
                            <TouchableOpacity
                                style={styles.iconContainer}
                                onPress={() => router.push('/patient-quota')}
                            >
                                <Icon
                                    name="calendar-check-o"
                                    size={24}
                                    color={isActivePathPatientQuota ? Colors.primary : '#9C27B0'}
                                />
                                <Text style={[styles.iconText, isActivePathPatientQuota && styles.activeText]}>
                                    Kuota Pasien
                                </Text>
                            </TouchableOpacity>
                        )}

                        {/* Ikon Profile */}
                        <TouchableOpacity
                            style={styles.iconContainer}
                            onPress={() => router.push('/profile')}
                        >
                            <Icon
                                name="user-circle"
                                size={24}
                                color={pathname === '/profile' ? Colors.primary : '#607D8B'}
                            />
                            <Text style={[styles.iconText, pathname === '/profile' && styles.activeText]}>
                                Profile
                            </Text>
                        </TouchableOpacity>

                        {/* Tombol Tambah */}
                        {onAddPress && (
                            <TouchableOpacity style={styles.addButton} onPress={onAddPress}>
                                <Icon name="plus" size={24} color="#fff" />
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </SafeAreaView>
        </Provider>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        paddingBottom: 80, // Beri ruang untuk bottom navigation
    },
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: 10,
        backgroundColor: '#F5F5F5',
        borderTopWidth: 1,
        borderTopColor: '#DDD',
    },
    iconContainer: {
        alignItems: 'center',
    },
    iconText: {
        marginTop: 5,
        fontSize: 14,
        color: '#333',
    },
    activeText: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
    addButton: {
        position: 'absolute',
        bottom: 50,
        right: '50%',
        transform: [{ translateX: 28 }],
        backgroundColor: Colors.primary,
        width: 50,
        height: 50,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
});

export default FragmentDashboard;
