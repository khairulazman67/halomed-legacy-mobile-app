import React from 'react';
import { Text, StyleSheet, StyleProp, TextStyle } from 'react-native';

type TitleProps = {
    children: React.ReactNode; // Judul yang akan ditampilkan
    textAlign?: 'auto' | 'left' | 'right' | 'center' | 'justify'; // Perataan teks
    color?: string; // Warna teks
    fontSize?: number; // Ukuran font
    fontWeight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900'; // Ketebalan font
    numberOfLines?: number; // Jumlah baris teks
    ellipsizeMode?: 'head' | 'middle' | 'tail' | 'clip'; // Mode pemotongan teks
    style?: StyleProp<TextStyle>; // Style tambahan
};

const Title: React.FC<TitleProps> = ({
                                         children,
                                         textAlign = 'center',
                                         color = '#333',
                                         fontSize = 24,
                                         fontWeight = 'bold',
                                         numberOfLines,
                                         ellipsizeMode = 'tail',
                                         style,
                                     }) => {
    const titleStyle = StyleSheet.flatten([
        styles.title,
        {
            textAlign,
            color,
            fontSize,
            fontWeight,
        },
        style, // Style tambahan dari props
    ]);

    return (
        <Text
            style={titleStyle}
            numberOfLines={numberOfLines}
            ellipsizeMode={ellipsizeMode}
        >
            {children}
        </Text>
    );
};

const styles = StyleSheet.create({
    title: {
        // Default styles
    },
});

export default Title;
