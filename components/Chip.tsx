import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import {Colors} from "@/constants/Colors";


interface ChipProps {
    label: string;
    onDelete?: () => void;
};

const Chip: React.FC<ChipProps> = ({ label, onDelete }) => {
    return (
        <View style={styles.chip}>
            <Text style={styles.label}>{label}</Text>
            {onDelete && (
                <TouchableOpacity onPress={onDelete}>
                    <Text style={styles.deleteButton}>×</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
        marginBottom: 8,
        marginRight: 8,
        justifyContent: 'space-between',
    },
    label: {
        marginRight: 5,
        color: 'white',
    },
    deleteButton: {
        fontSize: 16,
        color: 'white',
    },
});

export default Chip;
