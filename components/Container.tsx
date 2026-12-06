import React from 'react';
import { Text, StyleSheet, View, ViewProps, StyleProp, ViewStyle } from 'react-native';

type ContainerProps = ViewProps & {
    backgroundColor?: string; // Warna background
    padding?: number; // Padding container
    borderBottomWidth?: number; // Ketebalan garis bawah
    borderBottomColor?: string; // Warna garis bawah
    rounded?: number; // Border radius
    shadow?: boolean; // Efek shadow
    flex?: number; // Flex value
    style?: StyleProp<ViewStyle>; // Style tambahan
};

const Container: React.FC<ContainerProps> = ({
                                                 children,
                                                 backgroundColor = '#FFF',
                                                 padding = 16,
                                                 rounded = 0,
                                                 shadow = false,
                                                 flex,
                                                 style,
                                                 ...props
                                             }) => {
    const containerStyle = StyleSheet.flatten([
        styles.container,
        {
            backgroundColor,
            padding,
            borderRadius: rounded,
            flex,
        },
        shadow && styles.shadow, // Tambahkan shadow jika shadow=true
        style, // Style tambahan dari props
    ]);

    return (
        <View style={containerStyle} {...props}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        // Default styles
    },
    shadow: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3, // Untuk Android
    },
});

export default Container;
