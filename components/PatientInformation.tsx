import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {I_PatientInformation} from "@/api/patient";
import {Colors} from "@/constants/Colors";

interface PatientInformationProps {
    information: I_PatientInformation;
}

const PatientInformation: React.FC<PatientInformationProps> = ({ information }) => {
    const infoMap = {
        CHECKED: { text: "Sudah diperiksa", color: Colors.green },
        NOT_CHECKED: { text: "Belum diperiksa", color: Colors.black },
        RESCHEDULED: { text: "Reschedule", color: Colors.yellow },
        NOT_PRESENT: { text: "Tidak hadir", color: Colors.red },
    };

    const { text, color } = infoMap[information] || { text: '', color: Colors.black };

    return (
        <Text style={styles.patientInfo}>
            Keterangan: <Text style={{ color, fontWeight: 'bold' }}>{text}</Text>
        </Text>
    );
};

const styles = StyleSheet.create({
    patientInfo: {
        fontSize: 14,
        marginBottom: 4,
    },
});


export default PatientInformation;
