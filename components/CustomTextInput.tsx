import React, { useState } from "react";
import {
    View,
    TextInput,
    StyleSheet,
    Text,
    Animated,
    FlatList,
    TouchableOpacity,
    Modal,
    TouchableWithoutFeedback
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import CardList from "@/components/CardList";
import SearchInput from "@/components/SeachInput";
import {Colors} from "@/constants/Colors";

interface CustomTextInputProps extends React.ComponentProps<typeof TextInput> {
    label: string;
    errorText?: string;
    options?: string[];
    onChangeText: (text: string) => void;
    value: string;
    onSelectOption?: (option: string) => void;
    secureTextEntry?: boolean;
    isPopUp?: boolean;
}

const CustomTextInput: React.FC<CustomTextInputProps> = (props) => {
    const {
        errorText,
        style,
        options = [],
        label,
        onChangeText,
        value,
        onSelectOption,
        secureTextEntry = false,
        isPopUp = false,
        ...rest
    } = props;

    const [filteredOptions, setFilteredOptions] = useState<string[]>([]);
    const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);
    const [showFormModal, setShowFormModal] = useState(false);

    const renderItem = ({ item }: { item: string }) => {
        return (
            <View>
                <Text style={{fontWeight: 'bold', color: 'white'}} onPress={() => {
                    onChangeText(item);
                    setShowFormModal(false);
                }}>{item}</Text>
            </View>
        );
    }
    const handleOptionSelect = (option: string) => {
        onChangeText(option);
        if (onSelectOption) {
            onSelectOption(option);
        }
        setFilteredOptions([]);
    };
    const input =
       <>
           <TextInput
               style={[styles.input, props.style, errorText ? styles.inputError : null]}
               autoCapitalize="none"
               autoCorrect={false}
               onTouchStart={() => setShowFormModal(true)}
               onChangeText={(text) => {
                   onChangeText(text);
                   const filtered = options.filter((item) => new RegExp(text.replace(/\s+/g, ".*"), "i").test(item));
                   setFilteredOptions(filtered);
               }}
               value={value}
               secureTextEntry={!isPasswordVisible}
               {...rest}
           />
           {secureTextEntry && (
               <TouchableOpacity
                   style={styles.iconContainer}
                   onPress={() => setIsPasswordVisible(!isPasswordVisible)}
               >
                   <Ionicons
                       name={isPasswordVisible ? "eye" : "eye-off"}
                       size={24}
                       color="gray"
                   />
               </TouchableOpacity>
           )}
       </>;

    return (
        <>
            {label && <Text style={styles.label}>{label}</Text>}
            {secureTextEntry ? (
                <View style={styles.inputContainer}>
                    {input}
                </View>
            ) : input}
            {props.errorText && <Text style={styles.errorText}>{props.errorText}</Text>}
            {filteredOptions.length > 0 && value.length > 0 && !isPopUp && (
                <Animated.View
                    style={styles.optionsList}
                >
                    <FlatList
                        data={filteredOptions}
                        keyExtractor={(item) => item}
                        renderItem={({ item }) => (
                            <TouchableOpacity onPress={() => handleOptionSelect(item)}>
                                <Text style={styles.optionText}>{item}</Text>
                            </TouchableOpacity>
                        )}
                        keyboardShouldPersistTaps="always"
                    />
                </Animated.View>
            )}

            {isPopUp && showFormModal && (
                <>
                    {label && <Text style={styles.label}>{label}</Text>}
                    <Modal animationType="slide" transparent={false} visible={showFormModal} style={{zIndex: 99}}>
                        <View style={{width: '95%', paddingVertical: 20, paddingHorizontal: 10 }}>
                            <SearchInput
                                placeholder={`${label}...`}
                                value={value}
                                onChangeText={(text) => {
                                    onChangeText(text);
                                    const filtered = options.filter((item) => new RegExp(text.replace(/\s+/g, ".*"), "i").test(item));
                                    setFilteredOptions(filtered);
                                }}
                                debounceTime={350}
                            />
                            <TouchableWithoutFeedback onPress={() => setShowFormModal(false)}>
                                <CardList
                                    emptyText="Data tidak ada"
                                    data={filteredOptions}
                                    renderItem={renderItem}
                                    isLoading={false}
                                    marginBottom={5}
                                    backgroundColor={Colors.primary}
                                />
                            </TouchableWithoutFeedback>
                        </View>
                    </Modal>
                </>
            )}
        </>
    );
};

const styles = StyleSheet.create({
    inputContainer: {
        position: "relative",
    },
    iconContainer: {
        position: "absolute",
        right: 10,
        top: 10,
    },
    input: {
        height: 40,
        borderWidth: 1,
        paddingHorizontal: 10,
        borderRadius: 5,
    },
    errorText: {
        color: 'red',
        fontSize: 12,
        marginBottom: 5
    },
    inputError: {
        borderColor: 'red',
    },
    label: {
        fontSize: 16,
        marginBottom: 5
    },
    optionsList: {
        marginTop: 5,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 5,
        backgroundColor: "#fff",
    },
    optionText: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
});

export default CustomTextInput;
