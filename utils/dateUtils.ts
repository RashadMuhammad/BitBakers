import { BudgetPeriod } from '../types';

export const getPeriodRange = (period: BudgetPeriod): { start: Date; end: Date } => {
    const today = new Date();
    const end = new Date(today);
    end.setHours(23, 59, 59, 999);

    let start = new Date(today);
    start.setHours(0, 0, 0, 0);

    switch (period) {
        case 'monthly':
            start.setDate(1);
            break;
        case 'weekly':
            const dayOfWeek = today.getDay(); // Sunday - 0, Saturday - 6
            start.setDate(today.getDate() - dayOfWeek);
            break;
        case 'bi-weekly':
            // Get week number to establish a consistent 2-week cycle
            const firstDayOfYear = new Date(today.getFullYear(), 0, 1);
            const pastDaysOfYear = (today.getTime() - firstDayOfYear.getTime()) / 86400000;
            const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
            
            const currentDayOfWeekB = today.getDay();
            
            if (weekNumber % 2 === 0) {
                // Even week: period started at the beginning of the previous week
                start.setDate(today.getDate() - currentDayOfWeekB - 7);
            } else {
                // Odd week: period started at the beginning of the current week
                start.setDate(today.getDate() - currentDayOfWeekB);
            }
            break;
    }
    
    return { start, end };
};
