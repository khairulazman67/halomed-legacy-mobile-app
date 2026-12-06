import React from 'react';
import {Text, StyleSheet, StyleProp, TextStyle, Linking, TouchableOpacity, View} from 'react-native';
import IconFA from "react-native-vector-icons/FontAwesome";

type ChatWhatsappProps = {
    phoneNumber: string;
};

export const openWhatsApp = (phoneNumber: string) => {
    const waUrl = `whatsapp://send?phone=${phoneNumber}`;
    const fallbackUrl = `https://wa.me/${phoneNumber}`;

    Linking.canOpenURL(waUrl)
        .then((supported) => {
            Linking.openURL(supported ? waUrl : fallbackUrl);
        })
        .catch((err) => console.error('Error opening WhatsApp:', err));
};

export const formatPhoneNumber = (input: string): string => {
    // Hapus semua karakter non-digit
    let number = input.replace(/\D+/g, '');

    // Pastikan diawali dengan '62'
    if (!number.startsWith('62')) return number;

    const prefix = '62';
    number = number.slice(2); // Hapus '62'

    // Default blok pertama: 4 digit
    let firstBlock = number.slice(0, 4);
    let rest = number.slice(4);

    // Kalau sisa tidak bisa dibagi habis 4, ganti firstBlock jadi 3 digit
    if (rest.length % 4 !== 0) {
        firstBlock = number.slice(0, 3);
        rest = number.slice(3);
    }

    const chunks: string[] = [];
    for (let i = 0; i < rest.length; i += 4) {
        chunks.push(rest.slice(i, i + 4));
    }

    return `${prefix} ${firstBlock}${chunks.length ? '-' + chunks.join('-') : ''}`;
};

const ChatWhatsapp: React.FC<ChatWhatsappProps> = ({phoneNumber}) => {



    return  <TouchableOpacity onPress={() => openWhatsApp(phoneNumber)}>
        <View style={styles.whatsappContainer}>
            <IconFA name="whatsapp" size={16} color="#25D366" />
            <Text style={styles.whatsappText}>Chat WhatsApp ({formatPhoneNumber(phoneNumber)})</Text>
        </View>
    </TouchableOpacity>
}

const styles = StyleSheet.create({
    whatsappContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 5,
        padding: 5,
        borderRadius: 5,
        backgroundColor: '#DCF8C6',
    },
    whatsappText: {
        fontSize: 14,
        color: '#25D366',
        marginLeft: 8,
    },
});
export default ChatWhatsapp;
