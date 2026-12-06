import React, { useState } from "react";
import { View, Text, TouchableOpacity, Platform, StyleSheet, Modal } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import Button from "@/components/Button";

interface CustomDatePickerProps {
    label: string;
    value?: string; // Bisa undefined
    errorText?: string;
    onChange: (date: string) => void;
    minimumDate?: Date;
    maximumDate?: Date;
}

const CustomDatePicker: React.FC<CustomDatePickerProps> = (props) => {
    const { label, value, errorText, onChange, minimumDate, maximumDate } = props;
    const [showPicker, setShowPicker] = useState(false);

    // Gunakan fallback agar tidak error di DateTimePicker
    const selectedDate = value ? dayjs(value, "YYYY-MM-DD").toDate() : minimumDate || maximumDate || new Date();

    const handleDateChange = (event: any, selectedDate?: Date) => {
        if (selectedDate) {
            onChange(dayjs(selectedDate).format("YYYY-MM-DD"));
        }
        setShowPicker(false);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>

            {/* Tombol untuk membuka DatePicker */}
            <TouchableOpacity style={styles.input} onPress={() => setShowPicker(true)}>
                <Text>{value ? dayjs(value).format("DD-MM-YYYY") : "Pilih Tanggal"}</Text>
            </TouchableOpacity>

            {/* Jika Android, gunakan picker default */}
            {Platform.OS === "android" && showPicker && (
                <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display="default"
                    minimumDate={minimumDate}
                    maximumDate={maximumDate}
                    onChange={handleDateChange}
                />
            )}

            {/* Jika iOS, tampilkan modal untuk picker */}
            {Platform.OS === "ios" && showPicker && (
                <Modal transparent={true} animationType="slide">
                    <View style={styles.modalBackground}>
                        <View style={styles.modalContainer}>
                            <DateTimePicker
                                value={selectedDate}
                                mode="date"
                                display="spinner"
                                minimumDate={minimumDate}
                                maximumDate={maximumDate}
                                onChange={handleDateChange}
                            />
                            <Button onPress={() => setShowPicker(false)}>Tutup</Button>
                        </View>
                    </View>
                </Modal>
            )}

            {errorText && <Text style={styles.errorText}>{errorText}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
        width: "100%",
    },
    label: {
        fontSize: 16,
        marginBottom: 8,
    },
    input: {
        padding: 12,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
    },
    errorText: {
        color: "red",
        fontSize: 12,
        marginTop: 4,
    },
    modalBackground: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
    },
    modalContainer: {
        backgroundColor: "white",
        padding: 16,
        borderRadius: 8,
        alignItems: "center",
    },
});

export default CustomDatePicker;
