import {ArrivalTime} from "@/api/patient";

export const Format = {
    inspectionDate(dateString: string, arrivalTime: ArrivalTime): string {
        const [day, dateYear] = this.date(dateString).split(',');

        return `${day} ${arrivalTime.toLowerCase()}, ${dateYear}`;
    },
    date(dateString: string): string {
        return new Intl.DateTimeFormat('id-ID', {
            weekday: 'long',
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        }).format(new Date(dateString));
    },
}
