import React from 'react';
import {StyleSheet, ScrollView, View} from 'react-native';

type CardProps = {
    children: React.ReactNode;
};

const Card: React.FC<CardProps> = ({ children}) => {
    return (
        <View style={styles.card}>{children}</View>
    );
};

const styles = StyleSheet.create({
    card: {
        padding: 20,
        backgroundColor: '#F5F5F5'
    }
});

export default Card;
