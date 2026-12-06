import React, { useState, useEffect } from 'react';
import { FlatList, Text, StyleSheet, StyleProp, ViewStyle, ViewProps, View, ActivityIndicator } from 'react-native';
import { Colors } from '@/constants/Colors';

interface CardListProps<T> extends ViewProps {
    emptyText: string;
    style?: StyleProp<ViewStyle>;
    data: T[];
    renderItem: ({ item }: { item: T }) => React.ReactNode;
    isLoading?: boolean;
    onLoadMore?: () => void;
    hasMoreData?: boolean;
    backgroundColor?: string;
    marginBottom?: number | undefined;
}

const CardList = <T,>({
                          emptyText,
                          style,
                          data,
                          renderItem,
                          isLoading,
                          onLoadMore,
                          hasMoreData,
                         marginBottom = 12,
                          backgroundColor = 'white',
                          ...props
                      }: CardListProps<T>) => {

    const handleLoadMore = () => {
        if (onLoadMore && hasMoreData && !isLoading) {
            onLoadMore();
        }
    };

    if (isLoading && data.length === 0) {
        return (
            <View style={[styles.listContainer, style]}>
                {[...Array(5)].map((_, index) => (
                    <View key={index} style={styles.loadingCard}>
                        <ActivityIndicator size="small" color={Colors.primary} />
                        <Text style={styles.loadingText}>Loading...</Text>
                    </View>
                ))}
            </View>
        );
    }

    return (
        <FlatList
            {...props}
            data={data}
            keyExtractor={(_, index) => index.toString()}
            renderItem={({ item, index }) => {
                return (
                    <View style={[styles.card, index === data.length - 1 ? styles.lastCard : {marginBottom}, {backgroundColor}]}>
                        {renderItem({ item })}
                    </View>
                );
            }}
            ListEmptyComponent={<Text style={styles.emptyText}>{emptyText}</Text>}
            contentContainerStyle={[styles.listContainer, style]}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.6}
            ListFooterComponent={
                isLoading && data.length > 0 ? (
                    <View style={styles.loadingCard}>
                        <ActivityIndicator size="small" color={Colors.primary} />
                        <Text style={styles.loadingText}>Loading more...</Text>
                    </View>
                ) : null
            }
        />
    );
};

const styles = StyleSheet.create({
    listContainer: {
        paddingBottom: 120,
    },
    emptyText: {
        textAlign: 'center',
        fontSize: 16,
        color: '#777',
        marginTop: 20,
    },
    card: {
        borderRadius: 8,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    lastCard: {
        marginBottom: 70,
    },
    loadingCard: {
        backgroundColor: '#FFF',
        borderRadius: 8,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 8,
        fontSize: 14,
        color: '#777',
    },
});

export default CardList;
