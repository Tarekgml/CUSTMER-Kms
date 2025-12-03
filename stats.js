document.addEventListener('DOMContentLoaded', () => {
    const totalClientsEl = document.getElementById('totalClients');
    const chartCanvas = document.getElementById('clientTypeChart');
    const individualClientsEl = document.getElementById('individualClients');
    const companyClientsEl = document.getElementById('companyClients');

    const getClients = () => JSON.parse(localStorage.getItem('clients')) || [];

    function displayStats() {
        const clients = getClients();

        const totalClients = clients.length;
        const individualClients = clients.filter(c => c.type === 'فرد').length;
        const companyClients = clients.filter(c => c.type === 'شركة').length;

        // تحديث الواجهة بالبيانات
        totalClientsEl.textContent = totalClients;
        individualClientsEl.textContent = individualClients;
        companyClientsEl.textContent = companyClients;

        // إنشاء الرسم البياني
        new Chart(chartCanvas, {
            type: 'pie',
            data: {
                labels: ['الأفراد', 'الشركات'],
                datasets: [{
                    label: 'نسبة العملاء',
                    data: [individualClients, companyClients],
                    backgroundColor: [
                        '#e9ecef', // لون الأفراد
                        '#007bff'  // لون الشركات
                    ],
                    borderColor: [
                        '#adb5bd',
                        '#0056b3'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: 'توزيع أنواع العملاء'
                    }
                }
            }
        });
    }

    displayStats();
});