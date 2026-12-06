import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList } from "react-native";

export interface SelectOption<T> {
    label: string;
    value: T;
}

interface SelectProps<T> {
    label: string;
    selectedValue: T;
    onValueChange: (itemValue: T) => void;
    options: Array<SelectOption<T>>;
    errorText?: string;
    defaultSelectText?: string
}

const Select = <T extends string | number | null>({
                                               label,
                                               selectedValue,
                                               onValueChange,
                                               options,
                                               errorText,
                                                defaultSelectText = "Pilih"
                                           }: SelectProps<T>) => {
    const [visible, setVisible] = useState(false);

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <TouchableOpacity style={styles.selectBox} onPress={() => setVisible(true)}>
                <Text style={styles.selectText}>
                    {options.find((o) => o.value === selectedValue)?.label || defaultSelectText}
                </Text>
            </TouchableOpacity>

            {/* MODAL FULL SCREEN */}
            <Modal visible={visible} transparent animationType="fade">
                <TouchableOpacity style={styles.overlay} onPress={() => setVisible(false)} />
                <View style={styles.modalContent}>
                    <FlatList
                        data={options}
                        keyExtractor={(item, i) => i.toString()}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.option}
                                onPress={() => {
                                    onValueChange(item.value);
                                    setVisible(false);
                                }}
                            >
                                <Text style={styles.optionText}>{item.label}</Text>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            </Modal>

            {errorText && <Text style={styles.errorText}>{errorText}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    label: {
        fontSize: 16,
        marginBottom: 5,
    },
    selectBox: {
        borderWidth: 1,
        padding: 10,
        borderRadius: 8,
        justifyContent: "center",
    },
    selectText: {
        fontSize: 16,
        textAlign: "center",
    },
    errorText: {
        color: "red",
        fontSize: 14,
        marginTop: 5,
    },
    modalContent: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "white",
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        paddingVertical: 20,
        maxHeight: "50%",
    },
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
    },
    option: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#ddd",
    },
    optionText: {
        fontSize: 18,
        textAlign: "center",
    },
});

export default Select;
