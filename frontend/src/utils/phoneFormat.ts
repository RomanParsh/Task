// Форматирует телефон для отображения: "79991234567" -> "+7 (999) 123-45-67"
export const formatPhoneDisplay = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '');

    if (cleaned.length === 0) return '';
    if (cleaned.length === 1) return '+7';

    let formatted = '+7';
    if (cleaned.length > 1) {
        formatted += ' (' + cleaned.slice(1, 4);
    }
    if (cleaned.length >= 4) {
        formatted += ') ' + cleaned.slice(4, 7);
    }
    if (cleaned.length >= 7) {
        formatted += '-' + cleaned.slice(7, 9);
    }
    if (cleaned.length >= 9) {
        formatted += '-' + cleaned.slice(9, 11);
    }

    return formatted;
};

// Очищает телефон для хранения: "+7 (999) 123-45-67" -> "79991234567"
export const cleanPhone = (phone: string): string => {
    return phone.replace(/\D/g, '');
};

// Обрабатывает ввод телефона в реальном времени
export const handlePhoneInput = (value: string): string => {
    const cleaned = cleanPhone(value);
    const limited = cleaned.slice(0, 11); // Ограничиваем 11 цифрами (7 + 10)
    return formatPhoneDisplay(limited);
};
