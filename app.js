document.addEventListener('DOMContentLoaded', () => {
    // --- العناصر ---
    const addClientBtn = document.getElementById('addClientBtn');
    const formModal = document.getElementById('formModal');
    const closeModalBtn = formModal.querySelector('.close-btn');
    const clientForm = document.getElementById('clientForm');
    const clientsGrid = document.getElementById('clientsGrid');
    const searchInput = document.getElementById('searchInput');
    const phoneSearchInput = document.getElementById('phoneSearchInput');
    const modalTitle = document.getElementById('modalTitle');
    const noClientsMessage = document.getElementById('noClientsMessage');
    const viewModal = document.getElementById('viewModal');
    const closeViewModalBtn = viewModal.querySelector('.close-btn');
    const deleteConfirmModal = document.getElementById('deleteConfirmModal');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const exportBtn = document.getElementById('exportBtn');
    const importBtn = document.getElementById('importBtn');
    const csvFileInput = document.getElementById('csvFileInput');
    const sortOptions = document.getElementById('sortOptions');


    // --- قاعدة البيانات المحلية ---
    // لاستخدام قاعدة بيانات حقيقية، ستقوم باستبدال هذه العمليات
    // بطلبات API (fetch) إلى الخادم الخاص بك.
    const getClients = () => JSON.parse(localStorage.getItem('clients')) || [];
    const saveClients = (clients) => localStorage.setItem('clients', JSON.stringify(clients));
    let clients = getClients();
    let clientIdToDelete = null;

    // --- وظائف الاستيراد والتصدير ---

    const exportToCsv = () => {
        const headers = ['id', 'name', 'code', 'phone', 'address', 'location', 'type', 'notes', 'paymentType'];
        const csvRows = [headers.join(',')];

        const currentClients = getClients(); // تصدير جميع العملاء

        for (const client of currentClients) {
            const values = headers.map(header => {
                const escaped = ('' + client[header]).replace(/"/g, '""'); // التعامل مع علامات الاقتباس
                return `"${escaped}"`;
            });
            csvRows.push(values.join(','));
        }

        const csvString = csvRows.join('\n');
        const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' }); // \uFEFF for Excel BOM

        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'clients.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const importFromCsv = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target.result;
            const rows = text.split('\n').slice(1); // تجاهل الصف الأول (العناوين)
            let addedClients = 0;
            let updatedClients = 0;

            rows.forEach(row => {
                if (row.trim() === '') return;
                const columns = row.split(',');

                // تنظيف البيانات من علامات الاقتباس
                const cleanColumns = columns.map(col => col.trim().replace(/^"|"$/g, ''));
                
                const clientCode = cleanColumns[2];
                if (!clientCode) return; // تجاهل الصف إذا كان كود العميل فارغًا

                const clientData = {
                    name: cleanColumns[1],
                    code: clientCode,
                    phone: cleanColumns[3],
                    address: cleanColumns[4],
                    location: cleanColumns[5],
                    type: cleanColumns[6] || 'فرد', //قيمة افتراضية
                    notes: cleanColumns[7] || '',
                    paymentType: cleanColumns[8] || 'كاش',
                };

                const existingClientIndex = clients.findIndex(c => c.code === clientCode);

                if (existingClientIndex > -1) {
                    // تحديث العميل الحالي
                    clients[existingClientIndex] = { ...clients[existingClientIndex], ...clientData };
                    updatedClients++;
                } else {
                    // إضافة عميل جديد
                    clientData.id = Date.now() + Math.random(); // إنشاء ID فريد فقط للجدد
                    clients.push(clientData);
                    addedClients++;
                }
            });
            saveClients(clients); 
            renderClients();
            alert(`اكتمل الاستيراد!\n- تم إضافة: ${addedClients} عميل جديد\n- تم تحديث: ${updatedClients} عميل حالي`);
        };
        reader.readAsText(file);
    };

    // --- عرض العملاء ---
    const renderClients = () => {
        clientsGrid.innerHTML = '';
        const nameCodeSearchTerm = searchInput.value.toLowerCase();
        const phoneSearchTerm = phoneSearchInput.value.toLowerCase();
        const sortValue = sortOptions.value;

        let clientsToRender = [...clients];

        // 1. الفرز (يتم على البيانات بعد جلبها من الخادم)
        if (sortValue === 'name_asc') {
            clientsToRender.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
        } else { // date_desc (default)
            clientsToRender.sort((a, b) => b.id - a.id);
        }
        
        // 2. الفلترة
        const filteredClients = clientsToRender.filter(client =>
            (client.name.toLowerCase().includes(nameCodeSearchTerm) || 
             client.code.toLowerCase().includes(nameCodeSearchTerm)) &&
            (client.phone || '').toLowerCase().includes(phoneSearchTerm)
        );

        if (filteredClients.length === 0) {
            noClientsMessage.classList.remove('hidden');
        } else {
            noClientsMessage.classList.add('hidden');
        }

        filteredClients.forEach(client => {
            const card = document.createElement('div');
            card.className = 'client-card';
            if (client.type === 'شركة') {
                card.classList.add('company');
            }
            card.dataset.id = client.id; // استخدام id من قاعدة البيانات
            card.innerHTML = `
                <h3>${client.name}</h3>
                <p><strong>الكود:</strong> ${client.code}</p>
                <p><strong>الهاتف:</strong> ${client.phone}</p>
                <div class="card-actions">
                    <button class="edit-btn" data-id="${client.id}">تعديل</button>
                    <button class="delete-btn" data-id="${client.id}">حذف</button>
                </div>
            `;
            clientsGrid.appendChild(card);
        });
    };

    // --- فتح وإغلاق النوافذ ---
    const openModal = (mode = 'add', client = null) => {
        clientForm.reset();
        if (mode === 'add') {
            modalTitle.textContent = 'إضافة عميل جديد';
            document.getElementById('clientId').value = '';
        } else {
            modalTitle.textContent = 'تعديل بيانات العميل';
            document.getElementById('clientId').value = client.id;
            document.getElementById('name').value = client.name;
            document.getElementById('code').value = client.code;
            document.getElementById('phone').value = client.phone;
            document.getElementById('address').value = client.address;
            document.getElementById('location').value = client.location;
            document.getElementById('type').value = client.type || 'فرد';
            document.getElementById('notes').value = client.notes || '';
            document.getElementById('paymentType').value = client.paymentType || 'كاش';
        }
        formModal.style.display = 'block';
    };

    const closeModal = () => {
        formModal.style.display = 'none';
    };

    const openViewModal = (client) => {
        document.getElementById('viewName').textContent = client.name;
        document.getElementById('viewCode').textContent = client.code;
        document.getElementById('viewPhone').textContent = client.phone;
        document.getElementById('viewAddress').textContent = client.address || 'لا يوجد';
        
        document.getElementById('viewNotes').textContent = client.notes || 'لا يوجد';
        document.getElementById('viewPaymentType').textContent = client.paymentType || 'غير محدد';
        const locationLink = document.getElementById('viewLocation');
        if (client.location) {
            locationLink.href = client.location;
            locationLink.style.display = 'inline-block';
        } else {
            locationLink.style.display = 'none';
        }
        viewModal.style.display = 'block';
    };

    const closeViewModal = () => {
        viewModal.style.display = 'none';
    };

    const closeDeleteConfirmModal = () => {
        deleteConfirmModal.style.display = 'none';
        clientIdToDelete = null;
    };

    // --- معالجة النموذج (إضافة وتعديل) ---
    clientForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const clientId = document.getElementById('clientId').value;
        
        const clientData = {
            id: clientId ? Number(clientId) : Date.now(),
            name: document.getElementById('name').value,
            code: document.getElementById('code').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value,
            location: document.getElementById('location').value,
            type: document.getElementById('type').value,
            notes: document.getElementById('notes').value,
            paymentType: document.getElementById('paymentType').value,
        };

        if (clientId) { // تعديل
            clients = clients.map(c => c.id == clientId ? clientData : c);
        } else { // إضافة
            clients.push(clientData);
        }

        saveClients(clients);
        renderClients();
        closeModal();
    });

    // --- الأحداث ---
    addClientBtn.addEventListener('click', () => openModal('add'));
    closeModalBtn.addEventListener('click', closeModal);
    closeViewModalBtn.addEventListener('click', closeViewModal);
    cancelDeleteBtn.addEventListener('click', closeDeleteConfirmModal);
    deleteConfirmModal.querySelector('.close-btn').addEventListener('click', closeDeleteConfirmModal);

    window.addEventListener('click', (e) => {
        if (e.target === formModal) closeModal();
        if (e.target === viewModal) closeViewModal();
        if (e.target === deleteConfirmModal) closeDeleteConfirmModal();
    });
    searchInput.addEventListener('input', renderClients);
    phoneSearchInput.addEventListener('input', renderClients);
    sortOptions.addEventListener('change', renderClients);
    exportBtn.addEventListener('click', exportToCsv);
    importBtn.addEventListener('click', () => csvFileInput.click());
    csvFileInput.addEventListener('change', importFromCsv);




    clientsGrid.addEventListener('click', (e) => {
        const target = e.target;
        const card = target.closest('.client-card');
        if (!card) return;

        const id = card.dataset.id;
        const client = clients.find(c => c.id == id);

        if (target.classList.contains('edit-btn')) {
            const clientToEdit = client;
            openModal('edit', clientToEdit);
        } else if (target.classList.contains('delete-btn')) {
            clientIdToDelete = id;
            deleteConfirmModal.style.display = 'block';
        } else {
            // إذا تم النقر على البطاقة نفسها (وليس الأزرار)
            openViewModal(client);
        }
    });

    confirmDeleteBtn.addEventListener('click', () => {
        if (clientIdToDelete) {
            clients = clients.filter(c => c.id != clientIdToDelete);
            saveClients(clients);
            renderClients();
            closeDeleteConfirmModal();
        }
    });

    // --- دالة التحميل والعرض الأولية ---
    function initializeApp() {
        clients = getClients();
        renderClients();
    }

    initializeApp();
});
