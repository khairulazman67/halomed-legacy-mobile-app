import React from 'react';
import {TouchableOpacity, Text, ActivityIndicator, StyleSheet, TextStyle, StyleProp, ViewStyle} from 'react-native';
import { Colors } from '@/constants/Colors';

interface ButtonProps {
    onPress: () => void;
    isLoading?: boolean;
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
}

const Button: React.FC<ButtonProps> = ({
                                           onPress,
                                           isLoading = false,
                                           children,
                                           style,
                                           textStyle,
                                       }) => {

    const buttonStyle = StyleSheet.flatten([styles.button, style]);
    const textStyles = StyleSheet.flatten([styles.buttonText, textStyle]);

    return (
        <TouchableOpacity
            style={buttonStyle}
            onPress={onPress}
            disabled={isLoading}
        >
            {isLoading ? (
                <ActivityIndicator color="white" />
            ) : (
                <Text style={textStyles}>{children}</Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        backgroundColor: Colors.primary,
        padding: 12,
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
    },

    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default Button;
