document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('activityForm');
    const rangeSelect = document.getElementById('rangeSelect');
    const todayList = document.getElementById('todayList');
    const activityDateInput = document.getElementById('activityDate');
    const startTimeInput = document.getElementById('startTime');
    const endTimeInput = document.getElementById('endTime');
    const categorySelect = document.getElementById('category');
    const activityColorInput = document.getElementById('activityColor');
    const otherTitleContainer = document.getElementById('otherTitleContainer');
    const otherTitleInput = document.getElementById('otherTitle');

    // Initialize Flatpickr for Date
    const datePicker = flatpickr(activityDateInput, {
        defaultDate: "today",
        theme: "dark",
        dateFormat: "Y-m-d",
        onChange: (selectedDates, dateStr) => {
            renderView();
        }
    });

    // Initialize MDTimePicker for Start Time (Round Clock)
    mdtimepicker(startTimeInput, {
        timeFormat: 'hh:mm',
        format: 'hh:mm',
        theme: 'dark',
        hourPadding: true,
        clearBtn: true
    });

    // Initialize MDTimePicker for End Time (Round Clock)
    mdtimepicker(endTimeInput, {
        timeFormat: 'hh:mm',
        format: 'hh:mm',
        theme: 'dark',
        hourPadding: true,
        clearBtn: true
    });

    // Update default color when category changes
    categorySelect.addEventListener('change', () => {
        const defaultColors = {
            work: '#6366f1',
            study: '#ec4899',
            leisure: '#10b981',
            health: '#f59e0b',
            other: '#64748b'
        };

        if (categorySelect.value === 'other') {
            otherTitleContainer.classList.remove('d-none');
            otherTitleInput.setAttribute('required', 'required');
        } else {
            otherTitleContainer.classList.add('d-none');
            otherTitleInput.removeAttribute('required');
        }

        // Only update color if user hasn't manually changed it yet (simple logic)
        activityColorInput.value = defaultColors[categorySelect.value] || '#6366f1';
    });

    // Load initial data
    renderView();

    // Form Submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let activityName = document.getElementById('activityName').value;
        const category = categorySelect.value;
        const color = activityColorInput.value;

        if (category === 'other' && otherTitleInput.value) {
            activityName = `${activityName} (${otherTitleInput.value})`;
        }

        const activity = {
            name: activityName,
            startTime: startTimeInput.value,
            endTime: endTimeInput.value,
            category: category,
            color: color, // Store custom color
            date: activityDateInput.value
        };

        Storage.saveActivity(activity);
        form.reset();

        // Reset manual UI states
        datePicker.setDate(dayjs().format('YYYY-MM-DD'));
        otherTitleContainer.classList.add('d-none');
        activityColorInput.value = '#6366f1';

        renderView();
    });

    // Range Change
    rangeSelect.addEventListener('change', () => {
        renderView();
    });

    function renderView() {
        const range = rangeSelect.value;
        const activities = Storage.getActivitiesByRange(range);

        const filterDate = activityDateInput.value;
        const timelineActivities = Storage.getActivities().filter(a => a.date === filterDate);

        Charts.updateChart(activities);
        renderActivityList(timelineActivities);
    }

    function renderActivityList(activities) {
        if (activities.length === 0) {
            todayList.innerHTML = `<p class="text-center text-secondary py-4">No activities for ${activityDateInput.value}.</p>`;
            return;
        }

        activities.sort((a, b) => a.startTime.localeCompare(b.startTime));

        todayList.innerHTML = activities.map(a => `
            <div class="activity-item">
                <div class="d-flex align-items-center">
                    <div class="activity-color-indicator me-3" style="background-color: ${a.color || Charts.getCategoryColor(a.category)}; width: 12px; height: 12px; border-radius: 50%;"></div>
                    <div>
                        <span class="fw-semibold">${a.name}</span>
                        <div class="small text-secondary">${a.startTime} - ${a.endTime}</div>
                    </div>
                </div>
                <button class="btn btn-link text-danger btn-sm p-0 opacity-50 hover-opacity-100" onclick="deleteActivity(${a.id})">
                    <i data-lucide="trash-2" style="width: 16px;"></i>
                </button>
            </div>
        `).join('');

        if (window.lucide) {
            lucide.createIcons();
        }
    }

    window.deleteActivity = (id) => {
        if (confirm('Are you sure you want to delete this activity?')) {
            Storage.deleteActivity(id);
            renderView();
        }
    };
});
