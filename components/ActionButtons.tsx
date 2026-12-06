import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { Colors } from "@/constants/Colors";

interface ActionButtonsProps {
    onEdit?: () => void;
    onDelete?: () => void;
    onDetail?: () => void;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({ onEdit, onDelete, onDetail }) => {
    return (
        <View style={styles.actionButtons}>
            {onDetail && (
                <TouchableOpacity style={styles.actionButton} onPress={onDetail}>
                    <Icon name="info-circle" size={20} color={Colors.primary} />
                </TouchableOpacity>
            )}
            {onEdit && (
                <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
                    <Icon name="edit" size={20} color={Colors.primary} />
                </TouchableOpacity>
            )}
            {onDelete && (
                <TouchableOpacity style={styles.actionButton} onPress={onDelete}>
                    <Icon name="trash" size={20} color="#FF5722" />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 10,
    },
    actionButton: {
        padding: 8,
        borderRadius: 5,
        marginLeft: 8,
    },
});

export default ActionButtons;
