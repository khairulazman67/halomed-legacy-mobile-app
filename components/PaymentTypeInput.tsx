import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableWithoutFeedback, Keyboard
} from "react-native";
import Checkbox from "expo-checkbox";
import { Colors } from "@/constants/Colors";
import ActionButtons from "@/components/ActionButtons";
import CustomTextInput from "@/components/CustomTextInput";

export interface SelectedPayment {
    name: string;
    is_active: boolean;
}

type PaymentTypeInputProps = {
    selectedPayments: SelectedPayment[];
    onChange: (selected: SelectedPayment[]) => void;
    errorText?: string;
    additionalPaymentType: string;
    setAdditionalPaymentType: (text: string) => void;

};

const PaymentTypeInput: React.FC<PaymentTypeInputProps> = ({ selectedPayments, onChange, errorText, additionalPaymentType, setAdditionalPaymentType }) => {
    const removePaymentType = (index: number) => {
        onChange(selectedPayments.filter((_, i) => i !== index));
    };
    const [isAdditionalPaymentType, setIsAdditionalPaymentType] = useState(false);

    return (
        <View>
            <Text style={styles.label}>
                {String(!isAdditionalPaymentType ? 'Pilih Tipe Pembayaran:' : 'Tambah Tipe Pembayaran:')}
            </Text>

            {!isAdditionalPaymentType && selectedPayments.map((selectedPayment, i) => (
                <View key={i} style={styles.optionContainer}>
                    <Checkbox value={selectedPayment.is_active} color={Colors.primary} onTouchStart={() => {
                        onChange(selectedPayments.map((payment, j) => {
                            if (i === j) {
                                return { ...payment, is_active: !payment.is_active };
                            }
                            return payment;
                        }));
                    }} />
                    <Text style={styles.optionText}>{selectedPayment.name}</Text>
                    <ActionButtons onDelete={() => removePaymentType(i)} />
                </View>
            ))}

            {/* Input tambahan, tidak langsung masuk ke daftar */}
            <TouchableWithoutFeedback onPress={() => {
                setIsAdditionalPaymentType(false);
                Keyboard.dismiss();
            }}>
                <CustomTextInput
                    style={styles.input}
                    placeholder="Tambah tipe pembayaran"
                    value={additionalPaymentType}
                    onChangeText={setAdditionalPaymentType}
                    label={""}
                    onTouchStart={() => setIsAdditionalPaymentType(true)}
                    onSubmitEditing={() => setIsAdditionalPaymentType(false)}
                    onEndEditing={() => setIsAdditionalPaymentType(false)}
                />
            </TouchableWithoutFeedback>

            {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}
        </View>
    );
};

const styles = StyleSheet.create({
    label: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 8,
    },
    optionContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 5,
    },
    optionText: {
        flex: 1,
        marginLeft: 8,
        fontSize: 14,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 5,
        padding: 8,
        marginTop: 10,
    },
    errorText: {
        color: "red",
        fontSize: 12,
        marginTop: 5,
    },
});

export default PaymentTypeInput;
