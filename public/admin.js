// Admin Dashboard JavaScript - Fixed Version
const API_BASE = '/api';
let currentUser = null;
let currentOrders = [];
let currentServices = [];
let selectedOrders = [];

// Check if user is logged in on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing admin panel...');
    
    const token = localStorage.getItem('adminToken');
    const user = localStorage.getItem('adminUser');
    
    if (token && user) {
        try {
            currentUser = JSON.parse(user);
            console.log('User found:', currentUser);
            showMainContent();
            setTimeout(() => {
                loadDashboardStats();
                loadRecentOrders();
            }, 500);
        } catch (e) {
            console.error('Error parsing user data:', e);
            logout();
        }
    } else {
        console.log('No token found, showing login modal');
        showLoginModal();
    }
    
    initializeEventListeners();
});

function initializeEventListeners() {
    console.log('Initializing event listeners...');
    
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
        console.log('Login form listener added');
    }
    
    // Update status form
    const updateStatusForm = document.getElementById('updateStatusForm');
    if (updateStatusForm) {
        updateStatusForm.addEventListener('submit', handleUpdateStatus);
        console.log('Update status form listener added');
    }
    
    // Service form
    const serviceForm = document.getElementById('serviceForm');
    if (serviceForm) {
        serviceForm.addEventListener('submit', handleServiceSubmit);
        console.log('Service form listener added');
    }
    
    // Navigation links
    document.querySelectorAll('.nav-link[data-section]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            console.log('Navigation clicked:', section);
            showSection(section);
            
            // Update active nav
            document.querySelectorAll('.nav-link').forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
        });
        console.log('Navigation listener added for:', link.dataset.section);
    });
    
    // Filters and search
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', function() {
            console.log('Status filter changed:', this.value);
            loadAllOrders(this.value);
        });
    }
    
    const orderSearch = document.getElementById('orderSearch');
    if (orderSearch) {
        orderSearch.addEventListener('input', debounce(function() {
            console.log('Search input:', this.value);
            filterOrders(this.value);
        }, 300));
    }
    
    // Select all checkbox
    const selectAll = document.getElementById('selectAll');
    if (selectAll) {
        selectAll.addEventListener('change', function() {
            console.log('Select all toggled:', this.checked);
            toggleSelectAll(this.checked);
        });
    }
    
    // Order checkboxes
    document.addEventListener('change', function(e) {
        if (e.target.classList.contains('order-checkbox')) {
            updateSelectedOrders();
            const totalCheckboxes = document.querySelectorAll('.order-checkbox').length;
            const checkedCheckboxes = document.querySelectorAll('.order-checkbox:checked').length;
            const selectAllCheckbox = document.getElementById('selectAll');
            if (selectAllCheckbox) {
                selectAllCheckbox.checked = totalCheckboxes === checkedCheckboxes;
            }
        }
    });
    
    console.log('All event listeners initialized');
}

function showLoginModal() {
    console.log('Showing login modal');
    document.getElementById('mainContent').classList.add('d-none');
    const loginModalEl = document.getElementById('loginModal');
    if (loginModalEl) {
        const loginModal = new bootstrap.Modal(loginModalEl, {
            backdrop: 'static',
            keyboard: false
        });
        loginModal.show();
    }
}

function showMainContent() {
    console.log('Showing main content');
    const mainContent = document.getElementById('mainContent');
    const loginModalEl = document.getElementById('loginModal');
    
    if (mainContent) {
        mainContent.classList.remove('d-none');
    }
    
    if (loginModalEl) {
        const loginModal = bootstrap.Modal.getInstance(loginModalEl);
        if (loginModal) {
            loginModal.hide();
        }
        // Force remove modal backdrop
        document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
            backdrop.remove();
        });
        document.body.classList.remove('modal-open');
        document.body.style.removeProperty('overflow');
        document.body.style.removeProperty('padding-right');
    }
}

async function handleLogin(e) {
    e.preventDefault();
    console.log('Handling login...');
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const spinner = document.getElementById('loginSpinner');
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    if (!email || !password) {
        showAlert('Email dan password harus diisi!', 'danger');
        return;
    }
    
    spinner.classList.remove('d-none');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Logging in...';
    
    try {
        console.log('Sending login request...');
        const response = await fetch(`${API_BASE}/auth/admin-login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        console.log('Login response:', data);
        
        if (data.success && data.data && data.data.token) {
            localStorage.setItem('adminToken', data.data.token);
            localStorage.setItem('adminUser', JSON.stringify(data.data.user));
            currentUser = data.data.user;
            
            document.getElementById('loginEmail').value = '';
            document.getElementById('loginPassword').value = '';
            
            showMainContent();
            
            setTimeout(() => {
                loadDashboardStats();
                loadRecentOrders();
            }, 500);
            
            showAlert('Login berhasil! Selamat datang, ' + data.data.user.name, 'success');
        } else {
            showAlert(data.error?.message || 'Login gagal', 'danger');
        }
    } catch (error) {
        console.error('Login error:', error);
        showAlert('Terjadi kesalahan saat login: ' + error.message, 'danger');
    } finally {
        spinner.classList.add('d-none');
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Login';
    }
}

function logout() {
    console.log('Logging out...');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    currentUser = null;
    document.querySelectorAll('.alert-custom').forEach(alert => alert.remove());
    showLoginModal();
}

function showSection(section) {
    console.log('Showing section:', section);
    
    // Hide all sections
    document.querySelectorAll('[id$="Section"]').forEach(sectionEl => {
        sectionEl.classList.add('d-none');
    });
    
    // Show selected section
    const targetSection = document.getElementById(section + 'Section');
    if (targetSection) {
        targetSection.classList.remove('d-none');
        console.log('Section shown:', section);
    } else {
        console.error('Section not found:', section + 'Section');
    }
    
    // Update page title
    const titles = {
        dashboard: { title: 'Dashboard', subtitle: 'Ringkasan aktivitas marketplace' },
        orders: { title: 'Kelola Pesanan', subtitle: 'Lihat dan kelola semua pesanan' },
        services: { title: 'Kelola Layanan', subtitle: 'Tambah, edit, dan kelola layanan' },
        customers: { title: 'Data Pelanggan', subtitle: 'Informasi pelanggan dan statistik' }
    };
    
    if (titles[section]) {
        const titleEl = document.getElementById('pageTitle');
        const subtitleEl = document.getElementById('pageSubtitle');
        if (titleEl) titleEl.textContent = titles[section].title;
        if (subtitleEl) subtitleEl.textContent = titles[section].subtitle;
    }
    
    // Load section data
    switch (section) {
        case 'dashboard':
            loadDashboardStats();
            loadRecentOrders();
            break;
        case 'orders':
            loadAllOrders();
            break;
        case 'services':
            loadServices();
            break;
        case 'customers':
            loadCustomers();
            break;
    }
}

async function loadDashboardStats() {
    const token = localStorage.getItem('adminToken');
    if (!token) {
        console.log('No token, redirecting to login');
        logout();
        return;
    }
    
    try {
        console.log('Loading dashboard stats...');
        
        const response = await fetch(`${API_BASE}/admin/dashboard`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('Dashboard stats response status:', response.status);
        
        if (!response.ok) {
            if (response.status === 401) {
                console.log('Token expired, logging out...');
                logout();
                return;
            }
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Dashboard stats data:', data);
        
        if (data.success && data.data) {
            const stats = data.data;
            
            document.getElementById('totalOrders').textContent = stats.totalOrders || '0';
            document.getElementById('todayOrders').textContent = stats.todayOrders || '0';
            document.getElementById('pendingOrders').textContent = stats.pendingOrders || '0';
            document.getElementById('totalRevenue').textContent = formatCurrency(stats.totalRevenue || 0);
            
            console.log('Dashboard stats updated successfully');
        } else {
            console.error('Invalid dashboard stats response:', data);
        }
        
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        showAlert('Gagal memuat statistik: ' + error.message, 'warning');
        
        // Set default values
        document.getElementById('totalOrders').textContent = '0';
        document.getElementById('todayOrders').textContent = '0';
        document.getElementById('pendingOrders').textContent = '0';
        document.getElementById('totalRevenue').textContent = 'Rp 0';
    }
}

async function loadRecentOrders() {
    const token = localStorage.getItem('adminToken');
    if (!token) return;
    
    try {
        console.log('Loading recent orders...');
        
        const response = await fetch(`${API_BASE}/admin/orders?limit=10`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('Recent orders response status:', response.status);
        
        if (!response.ok) {
            if (response.status === 401) {
                logout();
                return;
            }
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Recent orders data:', data);
        
        const tbody = document.getElementById('ordersTableBody');
        if (!tbody) {
            console.error('Orders table body not found');
            return;
        }
        
        if (data.success && data.data && data.data.data) {
            const orders = data.data.data;
            
            if (orders.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4">Belum ada pesanan</td></tr>';
                return;
            }
            
            tbody.innerHTML = orders.map(order => `
                <tr>
                    <td><code>${order.order_id}</code></td>
                    <td>
                        <strong>${order.customer_name}</strong>
                        <br><small class="text-muted">${order.customer_email}</small>
                    </td>
                    <td>${order.service_name || 'N/A'}</td>
                    <td><strong>${formatCurrency(order.amount)}</strong></td>
                    <td>
                        <span class="badge bg-${getStatusColor(order.status)}">
                            ${getStatusText(order.status)}
                        </span>
                    </td>
                    <td><small>${formatDate(order.created_at)}</small></td>
                    <td>
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-primary" onclick="showUpdateStatusModal('${order.order_id}', '${order.status}')" title="Update Status">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-outline-info" onclick="viewOrderDetails('${order.order_id}')" title="View Details">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-outline-success" onclick="contactCustomer('${order.customer_phone || ''}', '${order.customer_name}', '${order.order_id}')" title="Contact">
                                <i class="fab fa-whatsapp"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');
            
            console.log('Recent orders table updated successfully');
        } else {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4">Tidak ada data</td></tr>';
        }
        
    } catch (error) {
        console.error('Error loading recent orders:', error);
        const tbody = document.getElementById('ordersTableBody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-danger">Error: ' + error.message + '</td></tr>';
        }
    }
}

async function loadServices() {
    try {
        console.log('Loading services...');
        
        const response = await fetch(`${API_BASE}/services`);
        
        if (!response.ok) {
            throw new Error('Failed to load services');
        }
        
        const data = await response.json();
        console.log('Services data:', data);
        
        const tbody = document.getElementById('servicesTableBody');
        if (!tbody) {
            console.error('Services table body not found');
            return;
        }
        
        if (data.success && data.data && data.data.data) {
            currentServices = data.data.data;
            
            if (currentServices.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4">Belum ada layanan</td></tr>';
                return;
            }
            
            tbody.innerHTML = currentServices.map(service => `
                <tr>
                    <td>
                        <div class="d-flex align-items-center">
                            <i class="${service.icon || 'fas fa-cog'} fa-2x text-${service.color || 'primary'} me-3"></i>
                            <div>
                                <strong>${service.name}</strong>
                                <div class="text-muted small">${service.description}</div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <strong>${formatCurrency(service.price)}</strong>
                        <small class="text-muted d-block">/${service.period || 'bulan'}</small>
                    </td>
                    <td>
                        <span class="badge bg-${service.status === 'active' ? 'success' : 'secondary'}">
                            ${service.status === 'active' ? 'Aktif' : 'Nonaktif'}
                        </span>
                    </td>
                    <td><span class="badge bg-info">${service.sort_order || 0}</span></td>
                    <td><small>${formatDate(service.created_at)}</small></td>
                    <td>
                        <div class="btn-group btn-group-sm">
                            <button 
                                class="btn btn-outline-primary" 
                                onclick="editService('${service.id}')" 
                                title="Edit Layanan"
                            >
                                <i class="fas fa-edit"></i>
                            </button>
                            <button 
                                class="btn btn-outline-danger" 
                                onclick="deleteService('${service.id}', '${service.name.replace(/'/g, '\\\'')}')" 
                                title="Hapus Layanan"
                            >
                                <i class="fas fa-trash"></i>
                            </button>
                            <button 
                                class="btn btn-outline-${service.status === 'active' ? 'warning' : 'success'}" 
                                onclick="toggleServiceStatus('${service.id}', '${service.status}')" 
                                title="${service.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'} Layanan"
                            >
                                <i class="fas fa-power-off"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');
            
            console.log('Services table updated successfully');
        } else {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4">Tidak ada data</td></tr>';
        }
        
    } catch (error) {
        console.error('Error loading services:', error);
        const tbody = document.getElementById('servicesTableBody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-danger">Error loading services</td></tr>';
        }
    }
}

// Service Management Functions
function showAddServiceModal() {
    console.log('Showing add service modal');
    document.getElementById('serviceModalTitle').textContent = 'Tambah Layanan Baru';
    document.getElementById('serviceForm').reset();
    document.getElementById('serviceId').value = '';
    
    // Set default values
    document.getElementById('servicePeriod').value = 'month';
    document.getElementById('serviceColor').value = 'primary';
    document.getElementById('serviceStatus').value = 'active';
    document.getElementById('serviceSortOrder').value = '0';
    
    const modal = new bootstrap.Modal(document.getElementById('serviceModal'));
    modal.show();
}

function editService(serviceId) {
    console.log('Editing service:', serviceId);
    const service = currentServices.find(s => s.id === serviceId);
    if (!service) {
        showAlert('Service not found', 'danger');
        return;
    }
    
    // Populate form dengan data service
    document.getElementById('serviceModalTitle').textContent = 'Edit Layanan';
    document.getElementById('serviceId').value = service.id;
    document.getElementById('serviceName').value = service.name;
    document.getElementById('serviceDescription').value = service.description;
    document.getElementById('servicePrice').value = service.price;
    document.getElementById('servicePeriod').value = service.period || 'month';
    document.getElementById('serviceIcon').value = service.icon || '';
    document.getElementById('serviceColor').value = service.color || 'primary';
    document.getElementById('serviceStatus').value = service.status || 'active';
    document.getElementById('serviceSortOrder').value = service.sort_order || 0;
    
    // Handle features
    if (service.features) {
        let features = [];
        if (Array.isArray(service.features)) {
            features = service.features;
        } else if (typeof service.features === 'string') {
            try {
                features = JSON.parse(service.features);
            } catch (e) {
                features = [service.features];
            }
        }
        document.getElementById('serviceFeatures').value = features.join('\n');
    } else {
        document.getElementById('serviceFeatures').value = '';
    }
    
    const modal = new bootstrap.Modal(document.getElementById('serviceModal'));
    modal.show();
}

function deleteService(serviceId, serviceName) {
    console.log('Deleting service:', serviceId, serviceName);
    document.getElementById('deleteItemName').textContent = serviceName;
    
    const confirmBtn = document.getElementById('confirmDeleteBtn');
    confirmBtn.onclick = () => confirmDeleteService(serviceId);
    
    const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
    modal.show();
}

async function confirmDeleteService(serviceId) {
    try {
        console.log('Confirming delete service:', serviceId);
        const token = localStorage.getItem('adminToken');
        const response = await fetch(`${API_BASE}/admin/services/${serviceId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Layanan berhasil dihapus!', 'success');
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('deleteModal'));
            modal.hide();
            
            loadServices();
        } else {
            showAlert(data.error?.message || 'Gagal menghapus layanan', 'danger');
        }
    } catch (error) {
        console.error('Delete service error:', error);
        showAlert('Gagal menghapus layanan', 'danger');
    }
}

async function toggleServiceStatus(serviceId, currentStatus) {
    console.log('Toggling service status:', serviceId, currentStatus);
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    const actionText = newStatus === 'active' ? 'mengaktifkan' : 'menonaktifkan';
    
    if (!confirm(`Apakah Anda yakin ingin ${actionText} layanan ini?`)) {
        return;
    }
    
    try {
        const token = localStorage.getItem('adminToken');
        const response = await fetch(`${API_BASE}/admin/services/${serviceId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: newStatus })
        });
        
        const data = await response.json();
        
        if (data.success) {
            const statusText = newStatus === 'active' ? 'diaktifkan' : 'dinonaktifkan';
            showAlert(`Layanan berhasil ${statusText}!`, 'success');
            loadServices();
        } else {
            showAlert(data.error?.message || 'Gagal mengubah status', 'danger');
        }
    } catch (error) {
        console.error('Toggle status error:', error);
        showAlert('Gagal mengubah status layanan', 'danger');
    }
}

async function handleServiceSubmit(e) {
    e.preventDefault();
    console.log('Handling service submit');
    
    const serviceId = document.getElementById('serviceId').value;
    const isEdit = !!serviceId;
    
    const featuresText = document.getElementById('serviceFeatures').value;
    const features = featuresText.split('\n').filter(f => f.trim()).map(f => f.trim());
    
    const serviceData = {
        name: document.getElementById('serviceName').value.trim(),
        description: document.getElementById('serviceDescription').value.trim(),
        price: parseFloat(document.getElementById('servicePrice').value),
        period: document.getElementById('servicePeriod').value,
        icon: document.getElementById('serviceIcon').value.trim(),
        color: document.getElementById('serviceColor').value,
        status: document.getElementById('serviceStatus').value,
        sort_order: parseInt(document.getElementById('serviceSortOrder').value) || 0,
        features: features
    };
    
    // Validation
    if (!serviceData.name || !serviceData.description || !serviceData.price) {
        showAlert('Nama, deskripsi, dan harga harus diisi', 'danger');
        return;
    }
    
    if (serviceData.price <= 0) {
        showAlert('Harga harus lebih dari 0', 'danger');
        return;
    }
    
    try {
        const token = localStorage.getItem('adminToken');
        let url = `${API_BASE}/admin/services`;
        let method = 'POST';
        
        if (isEdit) {
            url += `/${serviceId}`;
            method = 'PUT';
        }
        
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Menyimpan...';
        
        console.log('Sending service request:', method, url, serviceData);
        
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(serviceData)
        });
        
        const data = await response.json();
        console.log('Service response:', data);
        
        if (data.success) {
            showAlert(`Layanan berhasil ${isEdit ? 'diupdate' : 'ditambahkan'}!`, 'success');
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('serviceModal'));
            modal.hide();
            
            loadServices();
        } else {
            showAlert(data.error?.message || 'Gagal menyimpan layanan', 'danger');
        }
        
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        
    } catch (error) {
        console.error('Service submit error:', error);
        showAlert('Gagal menyimpan layanan', 'danger');
        
        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save me-1"></i> Simpan';
    }
}

// Export and Refresh Functions
async function exportServices() {
    try {
        console.log('Exporting services...');
        if (!currentServices.length) {
            await loadServices();
        }
        
        if (!currentServices.length) {
            showAlert('Tidak ada data layanan untuk diexport', 'warning');
            return;
        }
        
        const csvHeader = 'Name,Description,Price,Period,Icon,Color,Status,Sort Order,Features,Created At\n';
        const csvRows = currentServices.map(service => {
            const features = Array.isArray(service.features) 
                ? service.features.join(';') 
                : (service.features || '');
                
            return [
                `"${service.name}"`,
                `"${(service.description || '').replace(/"/g, '""')}"`,
                service.price,
                service.period || 'month',
                service.icon || '',
                service.color || '',
                service.status,
                service.sort_order || 0,
                `"${features}"`,
                new Date(service.created_at).toLocaleString('id-ID')
            ].join(',');
        }).join('\n');
        
        const csvContent = csvHeader + csvRows;
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        
        const downloadLink = document.createElement('a');
        downloadLink.href = URL.createObjectURL(blob);
        downloadLink.download = `services_${new Date().toISOString().split('T')[0]}.csv`;
        downloadLink.style.display = 'none';
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        
        showAlert('Export services berhasil!', 'success');
        
    } catch (error) {
        console.error('Export services error:', error);
        showAlert('Gagal export services: ' + error.message, 'danger');
    }
}

function refreshServices() {
    console.log('Refreshing services...');
    showAlert('Refreshing services...', 'info');
    loadServices();
}

// Utility Functions
function getStatusColor(status) {
    const colors = {
        'pending': 'warning',
        'processing': 'info',
        'completed': 'success',
        'cancelled': 'danger'
    };
    return colors[status] || 'secondary';
}

function getStatusText(status) {
    const texts = {
        'pending': 'Pending',
        'processing': 'Diproses',
        'completed': 'Selesai',
        'cancelled': 'Dibatalkan'
    };
    return texts[status] || status;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount || 0);
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showAlert(message, type = 'info') {
    console.log('Showing alert:', type, message);
    document.querySelectorAll('.alert-custom').forEach(alert => alert.remove());
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed alert-custom`;
    alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px; max-width: 500px;';
    alertDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check' : type === 'danger' ? 'times' : 'info'}-circle me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        if (alertDiv && alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

// Placeholder functions for buttons that haven't been implemented yet
function loadAllOrders(status) { console.log('loadAllOrders called with status:', status); }
function loadCustomers() { console.log('loadCustomers called'); }
function showUpdateStatusModal(orderId, status) { console.log('showUpdateStatusModal called:', orderId, status); }
function handleUpdateStatus(e) { console.log('handleUpdateStatus called'); }
function viewOrderDetails(orderId) { console.log('viewOrderDetails called:', orderId); }
function contactCustomer(phone, name, orderId) { 
    if (phone) {
        const message = `Halo ${name}, mengenai pesanan Anda dengan Order ID: ${orderId}`;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
    } else {
        showAlert('Nomor WhatsApp tidak tersedia', 'warning');
    }
}
function updateSelectedOrders() { console.log('updateSelectedOrders called'); }
function toggleSelectAll(checked) { console.log('toggleSelectAll called:', checked); }
function filterOrders(term) { console.log('filterOrders called:', term); }

// Make sure all functions are available globally
window.logout = logout;
window.showAddServiceModal = showAddServiceModal;
window.editService = editService;
window.deleteService = deleteService;
window.toggleServiceStatus = toggleServiceStatus;
window.confirmDeleteService = confirmDeleteService;
window.exportServices = exportServices;
window.refreshServices = refreshServices;
window.loadServices = loadServices;
window.showUpdateStatusModal = showUpdateStatusModal;
window.viewOrderDetails = viewOrderDetails;
window.contactCustomer = contactCustomer;

console.log('Admin.js loaded successfully');
