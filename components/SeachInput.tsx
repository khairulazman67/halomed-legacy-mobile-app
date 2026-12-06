import React, { useEffect, useState, useCallback } from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { debounce } from "lodash";
import CustomTextInput from "@/components/CustomTextInput";

type SearchInputWithClearProps = {
    placeholder: string; // Placeholder untuk input
    value: string; // Nilai input
    onChangeText: (text: string) => void; // Fungsi yang dipanggil saat teks berubah
    debounceTime?: number; // Waktu debounce (default: 250ms)
};

const SearchInput: React.FC<SearchInputWithClearProps> = ({
                                                              placeholder,
                                                              value,
                                                              onChangeText,
                                                              debounceTime = 250,
                                                          }) => {
    const [inputValue, setInputValue] = useState(value);

    // Buat fungsi debounce dengan useCallback
    const debouncedOnChangeText = useCallback(
        debounce((text: string) => {
            onChangeText(text); // Panggil fungsi onChangeText setelah debounce
        }, debounceTime),
        [debounceTime, onChangeText] // Recreate debounce jika debounceTime atau onChangeText berubah
    );

    // Update debounced value saat inputValue berubah
    useEffect(() => {
        debouncedOnChangeText(inputValue);
        return () => {
            debouncedOnChangeText.cancel(); // Cancel debounce saat komponen unmount
        };
    }, [inputValue, debouncedOnChangeText]);

    // Sync inputValue dengan value prop (jika value berubah dari luar)
    useEffect(() => {
        setInputValue(value);
    }, [value]);

    return (
        <View style={styles.container}>
            <CustomTextInput
                placeholder={placeholder}
                value={inputValue}
                onChangeText={(text) => setInputValue(text)} // Update inputValue langsung
                label=""
                style={styles.input} // Tambahkan style untuk input
            />
            {inputValue.length > 0 && (
                <TouchableOpacity
                    onPress={() => setInputValue("")} // Clear input
                    style={styles.clearButton}
                    activeOpacity={0.7} // Efek visual saat tombol ditekan
                >
                    <Icon name="close" size={20} color="#777" />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row", // Atur layout menjadi horizontal
        alignItems: "center", // Pusatkan vertikal
        borderRadius: 8,
        position: "relative", // Container sebagai referensi untuk positioning
    },
    input: {
        flex: 1, // Input akan mengambil sisa ruang yang tersedia
        paddingVertical: 10,
        marginBottom: 10,
    },
    clearButton: {
        position: "absolute", // Posisi absolut untuk tombol close
        right: 20, // Jarak dari kanan
        top: "50%", // Posisikan di tengah vertikal
        transform: [{ translateY: -10 }], // Sesuaikan posisi vertikal
    },
});

export default SearchInput;
