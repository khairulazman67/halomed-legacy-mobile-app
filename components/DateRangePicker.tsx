import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { Colors } from '@/constants/Colors';
import dayjs from "dayjs";

interface CustomDateRangePickerProps {
    onDateRangeSelected: (startDate: Date | null, endDate: Date | null) => void;
    onClose: () => void; // Prop untuk menutup picker
}

const CustomDateRangePicker: React.FC<CustomDateRangePickerProps> = ({ onDateRangeSelected, onClose }) => {
    const [selectedStartDate, setSelectedStartDate] = useState<Date | null>(null);
    const [selectedEndDate, setSelectedEndDate] = useState<Date | null>(null);

    const handleDayPress = (day: any) => {
        if (!selectedStartDate || (selectedStartDate && selectedEndDate)) {
            setSelectedStartDate(day.dateString);
            setSelectedEndDate(null);
        } else {
            const startDate = selectedStartDate;
            const endDate = day.dateString;

            if (new Date(startDate) > new Date(endDate)) {
                setSelectedStartDate(endDate);
                setSelectedEndDate(startDate);
            } else {
                setSelectedEndDate(endDate);
            }
        }
    };

    const handleReset = () => {
        setSelectedStartDate(null);
        setSelectedEndDate(null);
        onDateRangeSelected(null, null); // Reset tanggal
    };

    const handleSave = () => {
        if (selectedStartDate && selectedEndDate) {
            onDateRangeSelected(selectedStartDate, selectedEndDate); // Trigger fungsi simpan
            onClose(); // Tutup picker setelah simpan
        }
    };

    // Konfigurasi lokal untuk bahasa Indonesia
    LocaleConfig.locales['id'] = {
        monthNames: [
            'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
            'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ],
        monthNamesShort: [
            'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
            'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
        ],
        dayNames: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
        dayNamesShort: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
    };
    LocaleConfig.defaultLocale = 'id';

    // Membuat markedDates untuk rentang tanggal yang dipilih
    const markedDates: any = {};
    if (selectedStartDate) {
        markedDates[dayjs(selectedStartDate).format('YYYY-MM-DD')] = { startingDay: true, color: Colors.primary, textColor: '#fff' };
    }
    if (selectedEndDate) {
        markedDates[dayjs(selectedEndDate).format('YYYY-MM-DD')] = { endingDay: true, color: Colors.primary, textColor: '#fff' };
    }
    if (selectedStartDate && selectedEndDate) {
        let currentDate = new Date(selectedStartDate);
        const endDate = new Date(selectedEndDate);
        while (currentDate <= endDate) {
            const dateString = dayjs(currentDate).format('YYYY-MM-DD');
            if (dateString !== dayjs(selectedStartDate).format('YYYY-MM-DD') && dateString !== dayjs(selectedEndDate).format('YYYY-MM-DD')) {
                markedDates[dateString] = { color: Colors.primary + '80', textColor: '#fff' }; // Opacity 50%
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }
    }

    return (
        <View style={styles.container}>
            <Calendar
                onDayPress={handleDayPress}
                markedDates={markedDates}
                markingType="period"
                theme={{
                    calendarBackground: '#fff',
                    textSectionTitleColor: Colors.primary,
                    selectedDayBackgroundColor: Colors.primary,
                    selectedDayTextColor: '#fff',
                    todayTextColor: Colors.primary,
                    dayTextColor: '#000',
                    textDisabledColor: '#d9d9d9',
                    arrowColor: Colors.primary,
                    monthTextColor: Colors.primary,
                    textDayFontWeight: 'bold',
                    textMonthFontWeight: 'bold',
                    textDayHeaderFontWeight: 'bold',
                    selectedDotColor: Colors.primary,
                    reservationsBackgroundColor: Colors.primary,
                }}
            />
            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={[styles.button, styles.resetButton]}
                    onPress={handleReset}
                >
                    <Text style={styles.buttonText}>Reset</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.button, styles.saveButton, !selectedStartDate || !selectedEndDate ? styles.disabledButton : null]}
                    onPress={handleSave}
                    disabled={!selectedStartDate || !selectedEndDate} // Nonaktifkan tombol jika rentang belum lengkap
                >
                    <Text style={styles.buttonText}>Simpan</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.button, styles.closeButton]}
                    onPress={onClose}
                >
                    <Text style={styles.buttonText}>Close</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 16,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    button: {
        flex: 1,
        padding: 10,
        borderRadius: 5,
        alignItems: 'center',
        marginHorizontal: 5,
    },
    resetButton: {
        backgroundColor: Colors.primary,
    },
    saveButton: {
        backgroundColor: Colors.primary, // Warna untuk tombol Simpan
    },
    closeButton: {
        backgroundColor: Colors.secondary, // Warna untuk tombol Close
    },
    disabledButton: {
        backgroundColor: '#ccc', // Warna untuk tombol yang dinonaktifkan
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default CustomDateRangePicker;
