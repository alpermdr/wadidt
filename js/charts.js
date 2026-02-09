const Charts = {
    chartInstance: null,

    getCategoryColor(category) {
        const colors = {
            work: '#6366f1',
            study: '#ec4899',
            leisure: '#10b981',
            health: '#f59e0b',
            other: '#64748b'
        };
        return colors[category] || colors.other;
    },

    calculateDuration(start, end) {
        if (!start || !end) return 0;
        const startTime = dayjs(`2024-01-01 ${start}`);
        const endTime = dayjs(`2024-01-01 ${end}`);
        let diff = endTime.diff(startTime, 'minute');
        if (diff < 0) diff += 24 * 60; // Handle overnight
        return diff;
    },

    updateChart(activities) {
        const ctx = document.getElementById('activityChart').getContext('2d');
        const summary = {};
        const colorsMap = {};

        activities.forEach(a => {
            const duration = this.calculateDuration(a.startTime, a.endTime);
            summary[a.category] = (summary[a.category] || 0) + duration;
            // Store the latest color used for this category
            if (a.color) {
                colorsMap[a.category] = a.color;
            }
        });

        const labels = Object.keys(summary).map(cat => {
            const names = {
                work: 'Work',
                study: 'Education',
                leisure: 'Leisure',
                health: 'Health',
                other: 'Other'
            };
            return names[cat] || cat;
        });

        const data = Object.values(summary);
        const colors = Object.keys(summary).map(cat => colorsMap[cat] || this.getCategoryColor(cat));

        if (this.chartInstance) {
            this.chartInstance.destroy();
        }

        this.chartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderWidth: 0,
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#94a3b8',
                            usePointStyle: true,
                            padding: 25,
                            font: {
                                family: "'Inter', sans-serif",
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleFont: { size: 14, weight: 'bold' },
                        bodyFont: { size: 13 },
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: function (context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const value = context.raw;
                                const percentage = ((value / total) * 100).toFixed(1);
                                const hours = Math.floor(value / 60);
                                const mins = value % 60;
                                return ` ${context.label}: ${hours}h ${mins}m (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '75%',
                animation: {
                    animateRotate: true,
                    animateScale: true
                }
            }
        });

        this.updateStatsSummary(summary, colorsMap);
    },

    updateStatsSummary(summary, colorsMap) {
        const container = document.getElementById('statsSummary');
        const totalMinutes = Object.values(summary).reduce((a, b) => a + b, 0);

        if (totalMinutes === 0) {
            container.innerHTML = '<p class="text-center text-secondary py-5">No data available for the selected range.</p>';
            return;
        }

        let html = '<h4 class="small text-secondary text-uppercase mb-4 fw-bold ls-wider">Time Distribution</h4>';

        Object.keys(summary).sort((a, b) => summary[b] - summary[a]).forEach(cat => {
            const mins = summary[cat];
            const percentage = ((mins / totalMinutes) * 100).toFixed(0);
            const hours = (mins / 60).toFixed(1);
            const color = colorsMap[cat] || this.getCategoryColor(cat);
            const names = { work: 'Work', study: 'Education', leisure: 'Leisure', health: 'Health', other: 'Other' };

            html += `
                <div class="mb-4">
                    <div class="d-flex justify-content-between mb-2">
                        <span class="small fw-semibold d-flex align-items-center">
                            <span class="me-2" style="width: 8px; height: 8px; border-radius: 50%; background-color: ${color};"></span>
                            ${names[cat]}
                        </span>
                        <span class="small text-secondary font-monospace">${hours}h (${percentage}%)</span>
                    </div>
                    <div class="progress bg-dark" style="height: 8px; border-radius: 4px; overflow: hidden;">
                        <div class="progress-bar" role="progressbar" style="width: ${percentage}%; background: linear-gradient(90deg, ${color}, ${color}dd); transition: width 1s ease-out;" aria-valuenow="${percentage}" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }
};
