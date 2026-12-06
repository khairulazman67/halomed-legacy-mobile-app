import React, {LegacyRef, useEffect, useRef, useState} from "react";
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Modal,
    TouchableWithoutFeedback, Alert, ImageBackground
} from "react-native";
import DateTimePicker, {DateTimePickerEvent} from "@react-native-community/datetimepicker";
import { Colors } from "@/constants/Colors";
import Container from "@/components/Container";
import {AntDesign, MaterialCommunityIcons} from "@expo/vector-icons";
import { useLocalSearchParams, useNavigation, useRouter} from "expo-router";
import clinicBranchApi from "@/api/clinicBranch";
import patientApi from "@/api/patient";
import Ionicons from "react-native-vector-icons/Ionicons";
import {ArrivalTime, DetailsClinicPatientList} from "@/api/patient";
import {formatPhoneNumber, openWhatsApp} from "@/components/ChatWhatsapp";
import Button from "@/components/Button";
import ViewShot, { captureRef } from "react-native-view-shot";
import * as Sharing from 'expo-sharing';
import storage from "@/helpers/storage";
import dayjs from "dayjs";
import * as FileSystem from "expo-file-system";
import CustomDateRangePicker from "@/components/DateRangePicker";
import BgImage from "../../../../assets/images/Halomed 2D Logo Vertikal_Full Color_BG Terang.png";



const arrivalTimes: Array<ArrivalTime> = [
    "PAGI",
    "SIANG",
    "SORE",
];

const ClinicPatientScreen = ({navigation}: any) => {
    const { id } = useLocalSearchParams();
    const parseId = parseInt(id as string);
    const router = useRouter();

    const [date, setDate] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);
    const [clinicName, setClinicName] = useState<string>('');
    const [arrivalTime, setArrivalTime] = useState<ArrivalTime>("PAGI");
    const [isLoading, setIsLoading] = useState(true);
    const [clinicPatients, setClinicPatients] = useState<Array<DetailsClinicPatientList>>([]);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const viewRef = useRef<ViewShot>(null);

    const [isLoadingShare, setIsLoadingShare] = useState(false);

    const [isLoadingDownload, setIsLoadingDownload] = useState(false);
    const [showPopDownload, setShowPopDownload] = useState(false);
    const [showPickerDownload, setShowPickerDownload] = useState(false);
    const [showTimePickerDownload, setShowTimePickerDownload] = useState(false);

    // const [arrivalTimeDownload, setArrivalTimeDownload] = useState<ArrivalTime>("PAGI");
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);

    const userProfile = storage.useProfileUser();
    const isSuperAdmin = userProfile?.is_super_admin;
    const isClinicAdmin = userProfile?.is_clinic_admin;
    console.log(userProfile, 'userProfile');
    const onChangeDate = (event: DateTimePickerEvent, selectedDate?: Date) => {
        if (selectedDate) {
            setDate(selectedDate);
        }
        setShowPicker(false);
    };
    const captureAndShareScreenshot = async () => {
        try {
            setIsLoadingShare(true);
            const uri = await captureRef(viewRef, {
                format: "jpg",
                quality: 1,
            });

            setIsLoadingShare(false);

            await Sharing.shareAsync(uri, {
                mimeType: "image/jpeg",
                dialogTitle: `Bagikan hasil Pasien ${clinicName}`,
                UTI: "public.jpeg",
            });
        } catch (error) {
            setIsLoadingShare(false);
            console.error("Error capturing screenshot:", error);
        }
    };
    const fetchClinicName = async () => {
        try {
            setIsLoading(true);
            const detailsClinicBranch = await clinicBranchApi.details(parseId);
            setClinicName(detailsClinicBranch.name);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }

    const fetchPatients = async () => {
        try {
            setIsLoading(true);
            const detailsClinicPatientLists = await patientApi.detailsClinicPatientList(parseId, date, arrivalTime);
            setClinicPatients(detailsClinicPatientLists);
        } catch (error) {
            setClinicPatients([]);
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }


    useEffect(() => {
        fetchClinicName();
        fetchPatients();
    }, []);

    useEffect(() => {
        fetchPatients();
    }, [date, arrivalTime]);

    const blobToBase64 = (blob: Blob): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64data = reader.result as string;
                resolve(base64data.split(',')[1]); // Hapus prefix `data:*/*;base64,`
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    };

    const downloadPatient = async () => {
        if (!startDate || !endDate) {
            return Alert.alert('Error', 'Pilih tanggal terlebih dahulu');
        }
       try {
           setIsLoadingDownload(true);
           const responseFile = await patientApi.downloadExcel(parseId, {
               start_date: dayjs(startDate).format("YYYY-MM-DD"),
               end_date: dayjs(endDate).format("YYYY-MM-DD"),
               // arrival_time: arrivalTimeDownload
           });

           // Simpan file ke direktori perangkat

           const fileUri = FileSystem.documentDirectory + responseFile.filename;
           const base64Data = await blobToBase64(responseFile.blob);
           await FileSystem.writeAsStringAsync(fileUri, base64Data, {
               encoding: FileSystem.EncodingType.Base64,
           });
           setIsLoadingDownload(false);
           setShowPopDownload(false);
           // Buka dialog sharing untuk membagikan file
           await Sharing.shareAsync(fileUri, {
               mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
               dialogTitle: 'Unduh Data Pasien',
           });
       } catch (error: any) {
           setIsLoadingDownload(false);
           console.error(error);
           Alert.alert('Error', 'Gagal mengunduh file Excel');
       }
    }

    return (
        <ViewShot ref={viewRef} style={{ flex: 1, backgroundColor: "#fff" }}>
           <View style={styles.header}>
               {/* Left Arrow Icon */}
               <TouchableOpacity onPress={() => router.push(userProfile?.is_clinic_admin ? '/profile' : '/patient')} style={styles.icon}>
                   <Ionicons name="arrow-back" size={24} color="white" />
               </TouchableOpacity>

               {/* Title (wrapped when long) */}
               <View style={styles.titleContainer}>
                   <Text style={styles.title} numberOfLines={3}>{`Pasien ${clinicName}`}</Text>
               </View>

               {/* Plus Icon */}
               <TouchableOpacity onPress={() => router.push(`/clinic-branch/${id}/create`)} style={styles.icon}>
                   <Ionicons name="add" size={28} color="white" />
               </TouchableOpacity>
           </View>
           <Container>
               <View style={styles.filterContainer}>
                   <TouchableOpacity style={styles.filterButton} onPress={() => setShowPicker(true)}>
                       <Text style={styles.filterText}>PILIH TANGGAL</Text>
                   </TouchableOpacity>
                   <Text style={[styles.date, { flex: 1 }]}>{date.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}</Text>
                   <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", flex: 1 }}>
                       <AntDesign name="left" size={20} color={Colors.primary} style={{marginRight: 10 }} onPress={() => setDate(new Date(date.setDate(date.getDate() - 1)))} />
                       <AntDesign name="right" size={20} color={Colors.primary} onPress={() => setDate(new Date(date.setDate(date.getDate() + 1)))} />
                   </View>
               </View>
               <View style={styles.filterContainer}>
                   <TouchableOpacity style={styles.filterButton} onPress={() => setShowTimePicker(true)}>
                       <Text style={{
                           ...styles.filterText,
                           paddingHorizontal: 8
                       }}>PILIH WAKTU</Text>
                   </TouchableOpacity>
                   <Text style={[styles.date, { flex: 1 }]}>{arrivalTime.charAt(0) + arrivalTime.slice(1).toLowerCase()}</Text>
                   <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", flex: 1 }}>
                       <AntDesign name="left" size={20} color={Colors.primary} style={{marginRight: 10 }} onPress={() => {
                            const index = arrivalTimes.indexOf(arrivalTime);
                            if (index > 0) {
                                 setArrivalTime(arrivalTimes[index - 1]);
                            } else {
                                setArrivalTime(arrivalTimes[arrivalTimes.length - 1]);
                            }
                       }} />
                       <AntDesign name="right" size={20} color={Colors.primary} onPress={() => {
                            const index = arrivalTimes.indexOf(arrivalTime);
                            if (index < arrivalTimes.length - 1) {
                                 setArrivalTime(arrivalTimes[index + 1]);
                            } else {
                                setArrivalTime(arrivalTimes[0]);
                            }
                       }} />
                   </View>
               </View>
               <Modal
                   animationType="slide"
                   transparent={true}
                   visible={showTimePicker}
                   onRequestClose={() => setShowTimePicker(false)}
               >
                   {/* Sentuh di luar untuk menutup modal */}
                   <TouchableWithoutFeedback onPress={() => setShowTimePicker(false)}>
                       <View style={styles.modalContainer}>
                           {/* Kotak modal, sentuhan dalam modal tidak menutup */}
                           <TouchableWithoutFeedback>
                               <View style={styles.modalContent}>
                                   <Text style={{ fontSize: 20, marginBottom: 10, fontWeight: "bold" }}>PILIH WAKTU</Text>

                                   {arrivalTimes.map((time) => (
                                       <TouchableOpacity
                                           key={time}
                                           style={styles.timeOption}
                                           onPress={() => {
                                               setArrivalTime(time);
                                               setShowTimePicker(false);
                                           }}
                                       >
                                           <Text style={styles.timeText}>{time}</Text>
                                       </TouchableOpacity>
                                   ))}
                               </View>
                           </TouchableWithoutFeedback>
                       </View>
                   </TouchableWithoutFeedback>
               </Modal>
               {showPicker && (
                   <DateTimePicker value={date} mode="date" display="calendar" onChange={onChangeDate} />
               )}
               <Modal
                   animationType="slide"
                   transparent={true}
                   visible={showTimePickerDownload}
                   onRequestClose={() => setShowTimePickerDownload(false)}
               >
                   {/* Sentuh di luar untuk menutup modal */}
                   <TouchableWithoutFeedback onPress={() => setShowTimePickerDownload(false)}>
                       <View style={styles.modalContainer}>
                           {/* Kotak modal, sentuhan dalam modal tidak menutup */}
                           <TouchableWithoutFeedback>
                               <View style={styles.modalContent}>
                                   <Text style={{ fontSize: 20, marginBottom: 10, fontWeight: "bold" }}>PILIH WAKTU</Text>

                                   {arrivalTimes.map((time) => (
                                       <TouchableOpacity
                                           key={time}
                                           style={styles.timeOption}
                                           onPress={() => {
                                               // setArrivalTimeDownload(time);
                                               setShowTimePickerDownload(false);
                                           }}
                                       >
                                           <Text style={styles.timeText}>{time}</Text>
                                       </TouchableOpacity>
                                   ))}
                               </View>
                           </TouchableWithoutFeedback>
                       </View>
                   </TouchableWithoutFeedback>
               </Modal>

                   <Modal
                       animationType="slide"
                       transparent={true}
                       visible={showPopDownload}
                       onRequestClose={() => setShowPopDownload(false)}>
                       <TouchableWithoutFeedback onPress={() => setShowPopDownload(false)}>
                           <View style={styles.modalContainer}>
                               <View style={styles.modalContent}>
                                   <View style={styles.filterContainer}>
                                       <TouchableOpacity style={styles.filterButton} onPress={() => setShowPickerDownload(true)}>
                                           <Text style={styles.filterText}>PILIH TANGGAL</Text>
                                       </TouchableOpacity>
                                       <Text style={[styles.date]}>
                                           {startDate && endDate
                                               ? ` ${dayjs(startDate).format("DD-MM-YYYY")} - ${dayjs(endDate).format("DD-MM-YYYY")}`
                                               : " Filter Tanggal"}
                                       </Text>
                                   </View>

                                   {/* Custom Date Range Picker */}
                                   {showPickerDownload && (
                                       <CustomDateRangePicker
                                           onDateRangeSelected={(start, end) => {
                                               setStartDate(start);
                                               setEndDate(end);
                                           }}
                                           onClose={() => {
                                               setShowPickerDownload(false);
                                           }}
                                       />
                                   )}
                                   {/*<View style={styles.filterContainer}>*/}
                                   {/*    <TouchableOpacity style={styles.filterButton} onPress={() => setShowTimePickerDownload(true)}>*/}
                                   {/*        <Text style={{*/}
                                   {/*            ...styles.filterText,*/}
                                   {/*            paddingHorizontal: 8*/}
                                   {/*        }}>PILIH WAKTU</Text>*/}
                                   {/*    </TouchableOpacity>*/}
                                   {/*    <Text style={[styles.date, { flex: 1 }]}>{arrivalTimeDownload.charAt(0) + arrivalTimeDownload.slice(1).toLowerCase()}</Text>*/}
                                   {/*    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", flex: 1 }}>*/}
                                   {/*        <AntDesign name="left" size={20} color={Colors.primary} style={{marginRight: 10 }} onPress={() => {*/}
                                   {/*            const index = arrivalTimes.indexOf(arrivalTimeDownload);*/}
                                   {/*            if (index > 0) {*/}
                                   {/*                setArrivalTimeDownload(arrivalTimes[index - 1]);*/}
                                   {/*            } else {*/}
                                   {/*                setArrivalTimeDownload(arrivalTimes[arrivalTimes.length - 1]);*/}
                                   {/*            }*/}
                                   {/*        }} />*/}
                                   {/*        <AntDesign name="right" size={20} color={Colors.primary} onPress={() => {*/}
                                   {/*            const index = arrivalTimes.indexOf(arrivalTimeDownload);*/}
                                   {/*            if (index < arrivalTimes.length - 1) {*/}
                                   {/*                setArrivalTimeDownload(arrivalTimes[index + 1]);*/}
                                   {/*            } else {*/}
                                   {/*                setArrivalTimeDownload(arrivalTimes[0]);*/}
                                   {/*            }*/}
                                   {/*        }} />*/}
                                   {/*    </View>*/}
                                   {/*</View>*/}
                                   <Button
                                       isLoading={isLoadingDownload}
                                       onPress={downloadPatient}
                                       style={{
                                           marginTop: 10,
                                           padding: 15,
                                           borderRadius: 20,
                                           flexDirection: "row",
                                           alignItems: "center",
                                           justifyContent: "center",
                                           backgroundColor: Colors.green,
                                       }}
                                   >
                                       <MaterialCommunityIcons name="file-excel" size={18} color="white" />
                                       DOWNLOAD
                                   </Button>
                               </View>
                           </View>
                       </TouchableWithoutFeedback>
                   </Modal>
           </Container>
            <ImageBackground
                source={BgImage}
                style={{ flex: 1 }}
                resizeMode="cover"
            >
                <FlatList
                    data={clinicPatients}
                    keyExtractor={(item, i) => i.toString()}
                    ListHeaderComponent={() => (
                        <View style={styles.tableHeader}>
                            <Text style={[styles.columnHeader, { width: "5%" }]}>No</Text>
                            <Text style={[styles.columnHeader, { width: "32%" }]}>Nama</Text>
                            <Text style={[styles.columnHeader, { width: "25%" }]}>No.WA</Text>
                            <Text style={[styles.columnHeader, { width: "18%" }]}>Pembayaran</Text>
                            <Text style={[styles.columnHeader, { width: "8%" }]}>Ket</Text>
                            <Text style={[styles.columnHeader, { width: "12%" }]}>Status</Text>
                        </View>
                    )}
                    renderItem={({ item, index }) =>
                        isLoading ? (
                            <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
                        ) : (
                            <View style={styles.row}>
                                <Text style={[styles.cell, { width: "5%" }]}>{item.queue_number}</Text>
                                <Text style={[styles.cell, { width: "32%", textAlign: 'left', color: !item.is_reschedule ? Colors.blue : undefined }]}
                                      onPress={!item.is_reschedule ? () => router.push(`/patient/${item.id}`) : undefined}>{item.name}</Text>
                                <Text
                                    style={[styles.cell, { width: "25%", textAlign: 'left', color: Colors.blue }]}
                                    onPress={() => openWhatsApp(item.phone_number)}
                                >
                                    {formatPhoneNumber(item.phone_number)}
                                </Text>
                                <Text style={[styles.cell, { width: "18%", textAlign: 'center' }]}>{item.payment_type.charAt(0).toUpperCase()}</Text>
                                <Text style={[styles.cell, { width: "8%", textAlign: 'center' }]}>{item.information}</Text>
                                <View style={{ width: "12%", flexDirection: "row", justifyContent: "center" }}>
                                    <View style={[styles.statusIndicator, { backgroundColor: item.status }]} />
                                </View>
                            </View>
                        )
                    }
                />
            </ImageBackground>
            {!isLoadingShare && (
                <View style={[styles.containerButton, {justifyContent: isSuperAdmin || isClinicAdmin ? 'flex-start' : 'center'}]}>
                    {(isSuperAdmin || isClinicAdmin) && (
                        <Button
                            onPress={() => setShowPopDownload(true)}
                            style={{
                                width: '45%',
                                paddingVertical: 15,
                                marginRight: 30,
                                borderRadius: 20
                            }}>
                            DOWNLOAD
                        </Button>
                    )}
                    <Button
                        onPress={captureAndShareScreenshot}
                        isLoading={isLoadingShare}
                        style={{
                            width: '45%',
                            paddingVertical: 15,
                            borderRadius: 20
                        }}>
                        SHARE
                    </Button>
                </View>
            )}
       </ViewShot>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.primary,
        paddingVertical: 5,
        paddingHorizontal: 10,
    },
    title: {
        color: "white"
    },
    titleContainer: {
        flex: 1, // Allow title to take available space
        alignItems: 'center', // Center align text
    },
    filterContainer: { flexDirection: "row", alignItems: "center", justifyContent: "flex-start", marginBottom: 10 },
    filterButton: { backgroundColor: Colors.primary, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 100 },
    filterText: { color: "white", fontWeight: "bold" },
    date: { fontSize: 14, fontWeight: "bold", marginHorizontal: 10 },
    tableHeader: {
        flexDirection: "row",
        paddingBottom: 5,
    },
    columnHeader: {
        fontWeight: "600",
        fontSize: 11,
        textAlign: "center",
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 1,
    },
    cell: {
        fontSize: 10,
        textAlign: "center"
    },
    statusIndicator: {
        width: 10, // Sesuaikan ukuran sesuai kebutuhan
        height: 10,
        borderRadius: 5,
        justifyContent: "center",
    },
    modalContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalContent: {
        backgroundColor: "white",
        padding: 20,
        borderRadius: 10,
        width: "90%",
    },
    timeOption: {
        padding: 10,
        marginVertical: 5,
        backgroundColor: Colors.primary,
        borderRadius: 5,
        width: "100%",
        alignItems: "center",
    },
    timeText: {
        color: "white",
        fontWeight: "bold",
    },
    icon: {
        padding: 5,
    },
    containerButton: {
        position: 'absolute',
        bottom: 0,
        left: 10,
        right: 10,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 20,
    },
    noteContainer: {
        backgroundColor: "#f8f9fa",
        padding: 10,
        borderRadius: 5,
        marginBottom: 10,
    },
    noteItem: {
        fontSize: 14,
        color: "#333",
        marginBottom: 3,
    },
    guideList: {
        marginLeft: 0,
    },
});

export default ClinicPatientScreen;
