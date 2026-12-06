import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Keyboard } from 'react-native';
import CustomTextInput from "@/components/CustomTextInput";

interface AutoCompleteInputProps {
    value: string;
    onChangeText: (text: string) => void;
    onAddPaymentType: (type: string) => void; // Fungsi untuk menambahkan tipe pembayaran
    placeholder: string;
    errorText?: string;
}

const AutoCompleteInput: React.FC<AutoCompleteInputProps> = ({ value, onChangeText, onAddPaymentType, placeholder, errorText }) => {
    const handleSubmit = () => {
        if (value.trim()) {
            onAddPaymentType(value.trim()); // Tambahkan tipe pembayaran
            onChangeText(''); // Reset input
            Keyboard.dismiss(); // Sembunyikan keyboard
        }
    };

    return (
        <View>
            <CustomTextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                onSubmitEditing={handleSubmit} // Dipanggil saat tombol "Enter" ditekan
                returnKeyType="done" // Tombol "Enter" akan menampilkan "Done"
                label=""
                errorText={errorText}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        padding: 10,
        marginBottom: 10,
    },
});

export default AutoCompleteInput;
