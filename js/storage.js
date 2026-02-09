const Storage = {
    DB_KEY: 'wadidt_activities',

    getActivities() {
        const data = localStorage.getItem(this.DB_KEY);
        return data ? JSON.parse(data) : [];
    },

    saveActivity(activity) {
        const activities = this.getActivities();
        activities.push({
            id: Date.now(),
            ...activity,
            date: activity.date || dayjs().format('YYYY-MM-DD')
        });
        localStorage.setItem(this.DB_KEY, JSON.stringify(activities));
        return activities;
    },

    deleteActivity(id) {
        let activities = this.getActivities();
        activities = activities.filter(a => a.id !== id);
        localStorage.setItem(this.DB_KEY, JSON.stringify(activities));
        return activities;
    },

    getActivitiesByRange(range) {
        const activities = this.getActivities();
        const now = dayjs();
        
        switch(range) {
            case 'today':
                return activities.filter(a => a.date === now.format('YYYY-MM-DD'));
            case 'week':
                return activities.filter(a => {
                    const activityDate = dayjs(a.date);
                    return activityDate.isAfter(now.subtract(7, 'day'));
                });
            case 'month':
                return activities.filter(a => {
                    const activityDate = dayjs(a.date);
                    return activityDate.isAfter(now.subtract(30, 'day'));
                });
            default:
                return activities;
        }
    }
};
