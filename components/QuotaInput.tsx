import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';

// Definisikan tipe untuk props
type QuotaInputRowProps = {
    morningQuota?: number;
    afternoonQuota?: number;
    eveningQuota?: number;
    onMorningQuotaChange: (value: number) => void;
    onAfternoonQuotaChange: (value: number) => void;
    onEveningQuotaChange: (value: number) => void;
    errors?: {
        morning?: string;
        afternoon?: string;
        evening?: string;
    };
    editable: boolean;
};

const QuotaInputRow: React.FC<QuotaInputRowProps> = ({
                                                         morningQuota,
                                                         afternoonQuota,
                                                         eveningQuota,
                                                         onMorningQuotaChange,
                                                         onAfternoonQuotaChange,
                                                         onEveningQuotaChange,
                                                         errors,
                                                         editable = true,
                                                     }) => {
    return (
        <View style={styles.container}>
            <Text style={styles.label}>Jumlah Kuota Pasien</Text>
            <View style={styles.row}>
                {/* Input Kuota Pagi */}
                <View style={styles.inputContainer}>
                    <Text style={styles.timeLabel}>Pagi</Text>
                    <TextInput
                        style={[styles.input, errors?.morning ? styles.inputError : null]}
                        placeholder=""
                        value={morningQuota?.toString()}
                        onChangeText={(text) => {
                            const numericValue = text.replace(/[^0-9]/g, '');
                            const newValue = Math.min(9999, parseInt(numericValue) || 0);
                            onMorningQuotaChange(newValue);
                        }}
                        keyboardType="numeric"
                        maxLength={4}
                        editable={editable}
                    />
                    {errors?.morning && <Text style={styles.errorText}>{errors.morning}</Text>}
                </View>

                {/* Input Kuota Siang */}
                <View style={styles.inputContainer}>
                    <Text style={styles.timeLabel}>Siang</Text>
                    <TextInput
                        style={[styles.input, errors?.afternoon ? styles.inputError : null]}
                        placeholder=""
                        value={afternoonQuota?.toString()}
                        onChangeText={(text) => {
                            const numericValue = text.replace(/[^0-9]/g, '');
                            const newValue = Math.min(9999, parseInt(numericValue) || 0);
                            onAfternoonQuotaChange(newValue);
                        }}
                        keyboardType="numeric"
                        maxLength={4}
                        editable={editable}
                    />
                    {errors?.afternoon && <Text style={styles.errorText}>{errors.afternoon}</Text>}
                </View>

                {/* Input Kuota Sore */}
                <View style={styles.inputContainer}>
                    <Text style={styles.timeLabel}>Sore</Text>
                    <TextInput
                        style={[styles.input, errors?.evening ? styles.inputError : null]}
                        placeholder=""
                        value={eveningQuota?.toString()}
                        onChangeText={(text) => {
                            const numericValue = text.replace(/[^0-9]/g, '');
                            const newValue = Math.min(9999, parseInt(numericValue) || 0);
                            onEveningQuotaChange(newValue);
                        }}
                        keyboardType="numeric"
                        maxLength={4}
                        editable={editable}
                    />
                    {errors?.evening && <Text style={styles.errorText}>{errors.evening}</Text>}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    inputContainer: {
        flex: 1,
        marginHorizontal: 5,
    },
    timeLabel: {
        fontSize: 14,
        marginBottom: 5,
        textAlign: 'center',
    },
    input: {
        borderWidth: 1,
        borderRadius: 5,
        padding: 10,
        textAlign: 'center',
        fontSize: 16,
    },
    inputError: {
        borderColor: 'red',
    },
    errorText: {
        color: 'red',
        fontSize: 12,
        marginTop: 5,
        textAlign: 'center',
    },
});

export default QuotaInputRow;
