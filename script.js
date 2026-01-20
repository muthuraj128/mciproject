const API_ENDPOINT = '/records';

const tableBody = document.getElementById('tableBody');
const emptyState = document.getElementById('emptyState');
const recordCount = document.getElementById('recordCount');
const refreshBtn = document.getElementById('refreshBtn');
const errorMessage = document.getElementById('errorMessage');
const attendanceTable = document.getElementById('attendanceTable');

function formatDateTime(isoString) {
    const date = new Date(isoString);
    
    const dateOptions = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    };
    const formattedDate = date.toLocaleDateString('en-US', dateOptions);
    
    const timeOptions = { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
    };
    const formattedTime = date.toLocaleTimeString('en-US', timeOptions);
    
    return `${formattedDate} ${formattedTime}`;
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    setTimeout(() => {
        errorMessage.classList.remove('show');
    }, 5000);
}

function hideError() {
    errorMessage.classList.remove('show');
}

async function fetchAttendanceData() {
    try {
        refreshBtn.classList.add('loading');
        refreshBtn.disabled = true;
        hideError();

        const response = await fetch(API_ENDPOINT);
        
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        
        const sortedData = Array.isArray(data) 
            ? data.sort((a, b) => new Date(b.time) - new Date(a.time))
            : [];

        renderTable(sortedData);
        
    } catch (error) {
        console.error('Error fetching attendance data:', error);
        showError(`Failed to fetch attendance data: ${error.message}`);
        renderTable([]);
    } finally {
        refreshBtn.classList.remove('loading');
        refreshBtn.disabled = false;
    }
}

function renderTable(data) {
    tableBody.innerHTML = '';

    const count = data.length;
    recordCount.textContent = `${count} record${count !== 1 ? 's' : ''}`;

    if (count === 0) {
        emptyState.style.display = 'block';
        attendanceTable.style.display = 'none';
        return;
    }

    emptyState.style.display = 'none';
    attendanceTable.style.display = 'table';

    data.forEach(record => {
        const row = document.createElement('tr');
        
        const rollCell = document.createElement('td');
        rollCell.className = 'roll-number';
        rollCell.textContent = record.roll || 'N/A';
        
        const timeCell = document.createElement('td');
        timeCell.textContent = formatDateTime(record.time);
        
        row.appendChild(rollCell);
        row.appendChild(timeCell);
        tableBody.appendChild(row);
    });
}

refreshBtn.addEventListener('click', fetchAttendanceData);

fetchAttendanceData();

setInterval(fetchAttendanceData, 30000);
