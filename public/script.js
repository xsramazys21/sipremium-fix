// Enhanced JavaScript for Modern SIPREMIUM Homepage - COMPLETE FIXED VERSION
// All Hero Buttons Working - September 22, 2025

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    console.log('🚀 Initializing SIPREMIUM application...');
    
    // Initialize preloader
    initPreloader();
    
    // Initialize AOS animations
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-in-out',
            once: true,
            offset: 100
        });
        console.log('✅ AOS animations initialized');
    }
    
    // Initialize all components
    initNavbar();
    initHeroButtons(); // FIXED Hero buttons
    initCounters();
    setTimeout(() => {
        loadServices(); // Load services with delay
    }, 1000);
    initTestimonials();
    initScrollEffects();
    initOrderButtons();
    initContactSection();
    
    console.log('✅ All components initialized successfully');
}

// PRELOADER
function initPreloader() {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;
    
    setTimeout(() => {
        preloader.classList.add('fade-out');
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }, 2000);
    
    console.log('✅ Preloader initialized');
}

// NAVBAR
function initNavbar() {
    const navbar = document.getElementById('mainNav');
    if (!navbar) return;
    
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Add scrolled class when scrolled down
        if (scrollTop > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    });
    
    // Smooth scrolling for nav links (but not for buttons that have special handling)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        if (!anchor.classList.contains('btn') && !anchor.classList.contains('cta-nav')) {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        }
    });
    
    console.log('✅ Navbar initialized');
}

// ENHANCED HERO BUTTONS - COMPLETELY FIXED VERSION
function initHeroButtons() {
    console.log('🔧 Initializing hero buttons...');
    
    // Wait for DOM to be fully ready
    setTimeout(() => {
        
        // 1. "Lihat Layanan" button - Multiple selectors to catch all variations
        const viewServicesButtons = document.querySelectorAll(`
            a[href="#services"],
            .hero-btn-services,
            .cta-services-btn,
            .btn[onclick*="services"]
        `);
        
        console.log('Found View Services buttons:', viewServicesButtons.length);
        
        viewServicesButtons.forEach((btn, index) => {
            if (!btn.hasAttribute('data-hero-initialized')) {
                btn.setAttribute('data-hero-initialized', 'true');
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('🎯 View Services button clicked (button', index + 1, ')');
                    
                    // Add click animation
                    this.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        this.style.transform = 'scale(1)';
                    }, 150);
                    
                    // Scroll to services
                    scrollToServices();
                });
                console.log(`✅ View Services button ${index + 1} initialized`);
            }
        });
        
        // 2. "Chat Langsung" button - Multiple selectors
        const chatButtons = document.querySelectorAll(`
            a[href*="wa.me"],
            .hero-btn-chat,
            .whatsapp-btn,
            .btn[onclick*="whatsapp"]
        `);
        
        console.log('Found Chat buttons:', chatButtons.length);
        
        chatButtons.forEach((btn, index) => {
            if (!btn.hasAttribute('data-chat-initialized')) {
                btn.setAttribute('data-chat-initialized', 'true');
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('💬 Chat button clicked (button', index + 1, ')');
                    
                    // Add click animation
                    this.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        this.style.transform = 'scale(1)';
                    }, 150);
                    
                    // Show WhatsApp modal
                    showWhatsAppConfirmation();
                });
                console.log(`✅ Chat button ${index + 1} initialized`);
            }
        });
        
        // 3. Navigation CTA buttons
        const ctaNavButtons = document.querySelectorAll('.cta-nav, .nav-link[href="#services"]');
        
        ctaNavButtons.forEach((btn, index) => {
            if (!btn.hasAttribute('data-cta-initialized')) {
                btn.setAttribute('data-cta-initialized', 'true');
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('📱 CTA Nav button clicked (button', index + 1, ')');
                    
                    // Add animation
                    this.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        this.style.transform = 'scale(1)';
                    }, 150);
                    
                    scrollToServices();
                });
                console.log(`✅ CTA Nav button ${index + 1} initialized`);
            }
        });
        
        // 4. Event delegation fallback for dynamically created or missed buttons
        document.addEventListener('click', function(e) {
            const target = e.target.closest('.btn, a, button');
            if (!target) return;
            
            const text = target.textContent.toLowerCase().trim();
            const href = target.getAttribute('href');
            const onclick = target.getAttribute('onclick');
            
            // Check if it's a "Lihat Layanan" or services button
            if (!target.hasAttribute('data-hero-initialized') && 
                (text.includes('lihat layanan') || 
                 text.includes('lihat semua') || 
                 text.includes('mulai sekarang') ||
                 text.includes('pilih layanan') ||
                 href === '#services' ||
                 onclick?.includes('services'))) {
                
                e.preventDefault();
                e.stopPropagation();
                console.log('🎯 Fallback: View Services button clicked');
                target.setAttribute('data-hero-initialized', 'true');
                scrollToServices();
            }
            
            // Check if it's a chat/WhatsApp button
            if (!target.hasAttribute('data-chat-initialized') && 
                (text.includes('chat langsung') || 
                 text.includes('chat') ||
                 text.includes('whatsapp') ||
                 text.includes('konsultasi') ||
                 href?.includes('wa.me') ||
                 onclick?.includes('whatsapp'))) {
                
                e.preventDefault();
                e.stopPropagation();
                console.log('💬 Fallback: Chat button clicked');
                target.setAttribute('data-chat-initialized', 'true');
                showWhatsAppConfirmation();
            }
        });
        
        console.log('✅ Hero buttons initialization completed with fallback');
        
    }, 1000); // Increased timeout to ensure all elements are ready
}

// Enhanced scroll to services function
function scrollToServices() {
    console.log('📍 Scrolling to services section...');
    
    const servicesSection = document.getElementById('services');
    if (servicesSection) {
        // Smooth scroll
        servicesSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
        
        // Show notification after scroll
        setTimeout(() => {
            showNotification('🎯 Menampilkan layanan premium kami!', 'info');
            
            // Highlight services section temporarily
            const originalBackground = servicesSection.style.background;
            servicesSection.style.background = 'linear-gradient(135deg, #f8f9ff 0%, #e8edff 100%)';
            servicesSection.style.transition = 'background 0.5s ease';
            
            setTimeout(() => {
                servicesSection.style.background = originalBackground;
            }, 2000);
            
        }, 800);
        
        console.log('✅ Successfully scrolled to services');
    } else {
        console.error('❌ Services section not found');
        showNotification('⚠️ Section layanan tidak ditemukan', 'warning');
    }
}

// ENHANCED WHATSAPP MODAL WITH COMPLETE FUNCTIONALITY
function showWhatsAppConfirmation() {
    console.log('📱 Opening WhatsApp confirmation modal...');
    
    // Remove any existing modals first
    const existingModals = document.querySelectorAll('.whatsapp-modal');
    existingModals.forEach(modal => modal.remove());
    
    const modal = document.createElement('div');
    modal.className = 'modal fade whatsapp-modal';
    modal.innerHTML = `
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content" style="border-radius: 20px; border: none; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.2);">
                <div class="modal-header" style="background: linear-gradient(135deg, #25d366 0%, #128c7e 100%); color: white; border: none; padding: 2rem;">
                    <div class="w-100 text-center">
                        <div class="whatsapp-icon mb-3" style="
                            width: 80px;
                            height: 80px;
                            background: rgba(255,255,255,0.2);
                            border-radius: 50%;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            margin: 0 auto;
                            backdrop-filter: blur(10px);
                            animation: pulse 2s infinite;
                        ">
                            <i class="fab fa-whatsapp" style="font-size: 3rem; color: white;"></i>
                        </div>
                        <h4 class="mb-2">Hubungi Tim SIPREMIUM</h4>
                        <p class="mb-0 opacity-75">Dapatkan bantuan dan informasi terbaru tentang layanan premium kami</p>
                    </div>
                    <button type="button" class="btn-close btn-close-white position-absolute" data-bs-dismiss="modal" style="top: 1rem; right: 1rem;"></button>
                </div>
                
                <div class="modal-body p-4">
                    <!-- Quick Actions -->
                    <div class="row g-3 mb-4">
                        <div class="col-md-6">
                            <div class="contact-option p-4 rounded-3 border-0 h-100" style="background: linear-gradient(135deg, #f8f9ff 0%, #e8edff 100%); cursor: pointer; transition: transform 0.2s ease;" onclick="openWhatsAppDirect('cs')">
                                <div class="d-flex align-items-center">
                                    <div class="icon-wrapper me-3" style="
                                        width: 50px;
                                        height: 50px;
                                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                                        border-radius: 15px;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                    ">
                                        <i class="fas fa-headset text-white"></i>
                                    </div>
                                    <div>
                                        <h6 class="mb-1 text-primary fw-bold">Customer Service</h6>
                                        <small class="text-muted">Bantuan umum & informasi layanan</small>
                                    </div>
                                </div>
                                <div class="mt-3">
                                    <span class="btn btn-outline-primary btn-sm w-100">
                                        <i class="fab fa-whatsapp me-2"></i>Chat Sekarang
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="col-md-6">
                            <div class="contact-option p-4 rounded-3 border-0 h-100" style="background: linear-gradient(135deg, #f0fff4 0%, #dcfce7 100%); cursor: pointer; transition: transform 0.2s ease;" onclick="openWhatsAppDirect('order')">
                                <div class="d-flex align-items-center">
                                    <div class="icon-wrapper me-3" style="
                                        width: 50px;
                                        height: 50px;
                                        background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
                                        border-radius: 15px;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                    ">
                                        <i class="fas fa-shopping-cart text-white"></i>
                                    </div>
                                    <div>
                                        <h6 class="mb-1 text-success fw-bold">Order & Pembelian</h6>
                                        <small class="text-muted">Bantuan pemesanan & pembayaran</small>
                                    </div>
                                </div>
                                <div class="mt-3">
                                    <span class="btn btn-outline-success btn-sm w-100">
                                        <i class="fab fa-whatsapp me-2"></i>Order Sekarang
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Quick Messages -->
                    <div class="quick-messages">
                        <h6 class="mb-3 text-center">💬 Atau pilih pesan cepat:</h6>
                        <div class="d-flex flex-wrap gap-2 justify-content-center">
                            <button class="btn btn-outline-primary btn-sm" onclick="openWhatsAppWithMessage('Halo! Saya ingin mengetahui lebih lanjut tentang layanan premium account yang tersedia di SIPREMIUM.')">
                                🔍 Info Layanan
                            </button>
                            <button class="btn btn-outline-success btn-sm" onclick="openWhatsAppWithMessage('Halo! Saya tertarik untuk memesan akun premium. Bisa bantu prosesnya?')">
                                🛒 Pesan Langsung
                            </button>
                            <button class="btn btn-outline-warning btn-sm" onclick="openWhatsAppWithMessage('Halo! Apakah ada promo atau diskon khusus yang sedang berlangsung?')">
                                💰 Tanya Promo
                            </button>
                            <button class="btn btn-outline-info btn-sm" onclick="openWhatsAppWithMessage('Halo! Saya ingin konsultasi untuk memilih paket premium yang sesuai kebutuhan saya.')">
                                🤝 Konsultasi
                            </button>
                        </div>
                    </div>
                </div>
                
                <div class="modal-footer border-0 px-4 pb-4">
                    <div class="w-100">
                        <div class="row g-2">
                            <div class="col-6">
                                <button type="button" class="btn btn-outline-secondary w-100" data-bs-dismiss="modal">
                                    <i class="fas fa-times me-2"></i>Nanti Saja
                                </button>
                            </div>
                            <div class="col-6">
                                <button type="button" class="btn btn-success w-100" onclick="openWhatsAppDirect('general')" style="background: linear-gradient(135deg, #25d366 0%, #128c7e 100%); border: none;">
                                    <i class="fab fa-whatsapp me-2"></i>Chat Langsung
                                </button>
                            </div>
                        </div>
                        <div class="text-center mt-3">
                            <small class="text-muted">
                                <i class="fas fa-clock me-1"></i>
                                Tim kami online 24/7 untuk membantu Anda
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add hover effects
    modal.querySelectorAll('.contact-option').forEach(option => {
        option.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        option.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Initialize modal with Bootstrap
    const modalInstance = new bootstrap.Modal(modal, {
        backdrop: 'static',
        keyboard: true
    });
    
    modalInstance.show();
    
    // Clean up on modal close
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
    
    console.log('✅ WhatsApp modal displayed');
}

// WHATSAPP DIRECT FUNCTIONS
function openWhatsAppDirect(type = 'general') {
    const phoneNumber = '6281234567890'; // Ganti dengan nomor WhatsApp Anda
    
    const messages = {
        general: 'Halo Tim SIPREMIUM! 👋\n\nSaya tertarik dengan layanan premium account yang Anda tawarkan. Bisa tolong dijelaskan lebih detail mengenai:\n\n✅ Layanan yang tersedia\n✅ Harga dan paket\n✅ Cara pemesanan\n\nTerima kasih! 😊',
        cs: 'Halo Customer Service SIPREMIUM! 🎧\n\nSaya butuh bantuan mengenai layanan premium account. Mohon informasinya ya.\n\nTerima kasih! 🙏',
        order: 'Halo Tim Order SIPREMIUM! 🛒\n\nSaya ingin memesan akun premium. Mohon bantuannya untuk proses pemesanan.\n\nTerima kasih! 😊'
    };
    
    const message = messages[type] || messages.general;
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    
    console.log('📱 Opening WhatsApp:', type);
    
    showNotification('🚀 Membuka WhatsApp...', 'info');
    
    setTimeout(() => {
        window.open(whatsappURL, '_blank');
    }, 500);
    
    // Close modal
    const modal = document.querySelector('.modal.show');
    if (modal) {
        const modalInstance = bootstrap.Modal.getInstance(modal);
        modalInstance.hide();
    }
}

function openWhatsAppWithMessage(message) {
    const phoneNumber = '6281234567890';
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    
    showNotification('💬 Membuka WhatsApp dengan pesan...', 'info');
    
    setTimeout(() => {
        window.open(whatsappURL, '_blank');
    }, 500);
    
    // Close modal
    const modal = document.querySelector('.modal.show');
    if (modal) {
        const modalInstance = bootstrap.Modal.getInstance(modal);
        modalInstance.hide();
    }
}

// COUNTERS
function initCounters() {
    const counters = [
        { id: 'happyCustomers', target: 1250, suffix: '+' },
        { id: 'servicesCount', target: 15, suffix: '+' }
    ];
    
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = counters.find(c => c.id === entry.target.id);
                if (counter) {
                    animateCounter(entry.target, counter.target, counter.suffix);
                    observer.unobserve(entry.target);
                }
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => {
        const element = document.getElementById(counter.id);
        if (element) {
            observer.observe(element);
        }
    });
    
    console.log('✅ Counters initialized');
}

function animateCounter(element, target, suffix = '') {
    let current = 0;
    const increment = target / 100;
    const duration = 2000;
    const stepTime = duration / 100;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current) + suffix;
    }, stepTime);
}

// SERVICES LOADING - MAIN FUNCTION
async function loadServices() {
    const container = document.getElementById('servicesContainer');
    if (!container) {
        console.error('❌ Services container not found');
        return;
    }
    
    try {
        console.log('🔄 Loading services...');
        
        // Show loading state
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="loading-services py-5">
                    <div class="spinner-border text-primary mb-3" style="width: 3rem; height: 3rem;"></div>
                    <h5>Memuat layanan premium...</h5>
                    <p class="text-muted">Mohon tunggu sebentar</p>
                </div>
            </div>
        `;
        
        // Try to fetch from API first
        let services = [];
        let fromAPI = false;
        
        try {
            console.log('📡 Fetching from API: /api/services');
            const response = await fetch('/api/services?limit=50');
            console.log('📊 API Response status:', response.status);
            
            if (response.ok) {
                const data = await response.json();
                console.log('📋 API Response data:', data);
                
                if (data.success && data.data && data.data.data) {
                    services = data.data.data;
                    fromAPI = true;
                    console.log('✅ Services loaded from API:', services.length, 'items');
                } else {
                    console.warn('⚠️ API response format unexpected:', data);
                    throw new Error('Invalid API response format');
                }
            } else {
                const errorText = await response.text();
                console.error('❌ API Error:', response.status, errorText);
                throw new Error(`API Error: ${response.status}`);
            }
        } catch (apiError) {
            console.warn('⚠️ API failed, using fallback data:', apiError.message);
            services = getFallbackServices();
            fromAPI = false;
        }
        
        // Clear loading state
        container.innerHTML = '';
        
        if (services.length === 0) {
            // Show empty state
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <div class="empty-state">
                        <i class="fas fa-inbox fa-3x text-muted mb-3"></i>
                        <h4 class="text-muted">Belum Ada Layanan</h4>
                        <p class="text-muted">Layanan premium akan segera tersedia.</p>
                        <button class="btn btn-primary" onclick="loadServices()">
                            <i class="fas fa-refresh me-2"></i>Coba Lagi
                        </button>
                    </div>
                </div>
            `;
            return;
        }
        
        // Create service cards
        services.forEach((service, index) => {
            const serviceCard = createModernServiceCard(service, index);
            container.appendChild(serviceCard);
        });
        
        // Add source indicator (for debugging)
        if (!fromAPI) {
            const indicator = document.createElement('div');
            indicator.className = 'col-12 text-center mt-3';
            indicator.innerHTML = `
                <small class="text-muted">
                    <i class="fas fa-info-circle me-1"></i>
                    Menggunakan data demo (API tidak tersedia)
                </small>
            `;
            container.appendChild(indicator);
        }
        
        // Re-initialize AOS for new elements
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
        
        // Initialize filter system after services are loaded
        setTimeout(() => {
            ensureFilterButtonsHaveDataAttributes();
            initFilterSystem();
            
            // Debug the system
            console.log('🔍 Running filter system debug...');
            debugFilterSystem();
        }, 1000);
        
        console.log('✅ Services displayed successfully:', services.length, 'items');
        
    } catch (error) {
        console.error('💥 Fatal error loading services:', error);
        
        // Show error state
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="error-state">
                    <i class="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
                    <h4 class="text-warning">Gagal Memuat Layanan</h4>
                    <p class="text-muted mb-4">Terjadi kesalahan saat memuat data layanan.</p>
                    <div class="d-flex justify-content-center gap-3">
                        <button class="btn btn-primary" onclick="loadServices()">
                            <i class="fas fa-redo me-2"></i>Coba Lagi
                        </button>
                        <a href="https://wa.me/6281234567890" class="btn btn-success" target="_blank">
                            <i class="fab fa-whatsapp me-2"></i>Hubungi CS
                        </a>
                    </div>
                </div>
            </div>
        `;
    }
}

// FALLBACK SERVICES DATA WITH EXPLICIT CATEGORIES
// FALLBACK SERVICES DATA WITH REAL BRAND ICONS
function getFallbackServices() {
    return [
        {
            id: '1',
            name: "Netflix Premium",
            description: "Streaming unlimited dengan kualitas 4K dan tanpa iklan di semua device",
            price: 25000,
            period: "/bulan",
            icon: "fab fa-netflix", // Netflix brand icon
            iconFallback: "fas fa-tv", // Fallback icon
            brandColor: "#e50914", // Netflix red
            category: "streaming",
            features: ["Ultra HD 4K", "4 Device", "Tanpa Iklan", "Download Offline"]
        },
        {
            id: '2',
            name: "YouTube Premium",
            description: "YouTube tanpa iklan + YouTube Music premium untuk hiburan lengkap",
            price: 20000,
            period: "/bulan",
            icon: "fab fa-youtube", // YouTube brand icon
            iconFallback: "fas fa-play", // Fallback icon
            brandColor: "#ff0000", // YouTube red
            category: "streaming",
            features: ["Tanpa Iklan", "Background Play", "YouTube Music", "Download Video"]
        },
        {
            id: '3',
            name: "Spotify Premium",
            description: "Musik unlimited dengan kualitas tinggi dan fitur premium lengkap",
            price: 15000,
            period: "/bulan",
            icon: "fab fa-spotify", // Spotify brand icon
            iconFallback: "fas fa-music", // Fallback icon
            brandColor: "#1db954", // Spotify green
            category: "music",
            features: ["Skip Unlimited", "Download Music", "High Quality", "Tanpa Iklan"]
        },
        {
            id: '4',
            name: "Disney+ Hotstar",
            description: "Konten Disney, Marvel, Star Wars dan film Hollywood terbaru",
            price: 30000,
            period: "/bulan",
            icon: "fas fa-play-circle", // Generic play icon for Disney+
            iconFallback: "fas fa-film", // Fallback icon
            brandColor: "#113ccf", // Disney blue
            category: "streaming",
            features: ["4K Ultra HD", "Multi Device", "Download Offline", "Live Sports"]
        },
        {
            id: '5',
            name: "Canva Pro",
            description: "Design tool profesional dengan template dan aset premium unlimited",
            price: 35000,
            period: "/bulan",
            icon: "fas fa-palette", // Design icon
            iconFallback: "fas fa-brush", // Fallback icon
            brandColor: "#00c4cc", // Canva cyan
            category: "design",
            features: ["Premium Templates", "Remove Background", "Magic Resize", "Brand Kit"]
        },
        {
            id: '6',
            name: "ChatGPT Plus",
            description: "AI assistant terdepan dengan akses prioritas dan fitur terbaru",
            price: 100000,
            period: "/bulan",
            icon: "fas fa-robot", // AI robot icon
            iconFallback: "fas fa-brain", // Fallback icon
            brandColor: "#10a37f", // OpenAI green
            category: "ai",
            features: ["GPT-4 Access", "Priority Access", "Faster Response", "Plugin Access"]
        }
    ];
}


// COMPLETELY REWRITTEN SERVICE CARD CREATION WITH PROPER CATEGORIES
function createModernServiceCard(service, index) {
    const col = document.createElement('div');
    col.className = 'col-lg-4 col-md-6 mb-4';
    col.setAttribute('data-aos', 'fade-up');
    col.setAttribute('data-aos-delay', (index * 100).toString());
    
    // FIXED: Ensure proper category assignment
    let category = 'all'; // default fallback
    
    if (service.category) {
        category = service.category.toLowerCase().trim();
    } else if (service.name) {
        // Auto-detect category from service name if not provided
        const serviceName = service.name.toLowerCase();
        if (serviceName.includes('netflix') || serviceName.includes('youtube') || serviceName.includes('disney') || serviceName.includes('streaming')) {
            category = 'streaming';
        } else if (serviceName.includes('spotify') || serviceName.includes('music') || serviceName.includes('musik')) {
            category = 'music';
        } else if (serviceName.includes('canva') || serviceName.includes('design') || serviceName.includes('photoshop')) {
            category = 'design';
        } else if (serviceName.includes('chatgpt') || serviceName.includes('ai') || serviceName.includes('gpt')) {
            category = 'ai';
        }
    }
    
    // Map common variations to standard categories
    const categoryStandardization = {
        'video': 'streaming',
        'film': 'streaming',
        'movie': 'streaming',
        'audio': 'music',
        'song': 'music',
        'musik': 'music',
        'graphic': 'design',
        'creative': 'design',
        'art': 'design',
        'artificial': 'ai',
        'bot': 'ai',
        'gpt': 'ai'
    };
    
    category = categoryStandardization[category] || category;
    col.setAttribute('data-category', category);
    
    console.log(`🏷️ Service "${service.name}" assigned final category: "${category}"`);
    
    // Handle features array
    let features = [];
    if (service.features) {
        if (Array.isArray(service.features)) {
            features = service.features;
        } else if (typeof service.features === 'string') {
            try {
                features = JSON.parse(service.features);
            } catch (e) {
                features = service.features.split(',').map(f => f.trim());
            }
        }
    }
    
    const featuresHTML = features.length > 0 ? features.map(feature => 
        `<li><i class="fas fa-check text-success me-2"></i>${feature}</li>`
    ).join('') : '';
    
    // Format price
    const formattedPrice = typeof service.price === 'number' 
        ? service.price.toLocaleString('id-ID')
        : service.price?.toString() || '0';
    
    // Category-specific styling
    const categoryColors = {
        'streaming': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'music': 'linear-gradient(135deg, #1db954 0%, #1ed760 100%)',
        'design': 'linear-gradient(135deg, #00c4cc 0%, #7b68ee 100%)',
        'ai': 'linear-gradient(135deg, #ff6b6b 0%, #ffa726 100%)',
        'all': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    };
    
    const iconGradient = categoryColors[category] || categoryColors['all'];
    
    col.innerHTML = `
        <div class="service-card h-100 shadow-lg border-0" style="
            border-radius: 20px; 
            transition: all 0.3s ease;
            background: linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%);
        ">
            <div class="card-body p-4 text-center">
                <!-- Service Icon -->
                <div class="service-icon mx-auto mb-3" style="
                    width: 80px; 
                    height: 80px; 
                    background: ${iconGradient};
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
                    transition: transform 0.3s ease;
                ">
                    <i class="${service.icon || 'fas fa-star'} text-white" style="font-size: 2rem;"></i>
                </div>
                
                <!-- Service Title -->
                <h3 class="service-title mb-3" style="
                    color: #2d3748; 
                    font-weight: 700;
                    font-size: 1.4rem;
                ">
                    ${service.name}
                </h3>
                
                <!-- Service Description -->
                <p class="service-description mb-4 text-muted" style="
                    line-height: 1.6;
                    font-size: 0.95rem;
                ">
                    ${service.description}
                </p>
                
                <!-- Price Tag -->
                <div class="price-tag mb-4" style="
                    background: ${iconGradient};
                    color: white;
                    padding: 15px 25px;
                    border-radius: 50px;
                    font-weight: 700;
                    font-size: 1.25rem;
                    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
                    display: inline-block;
                ">
                    Rp ${formattedPrice}${service.period || '/bulan'}
                </div>
                
                <!-- Features List -->
                ${featuresHTML ? `
                    <ul class="service-features list-unstyled mb-4 text-start" style="
                        background: #f8f9ff;
                        border-radius: 15px;
                        padding: 20px;
                        border: 1px solid #e2e8f0;
                    ">
                        ${featuresHTML}
                    </ul>
                ` : ''}
                
                <!-- Order Button -->
                <button class="btn-order btn btn-outline-primary btn-lg w-100" 
                        data-service-id="${service.id}"
                        style="
                            border-radius: 50px;
                            border: 2px solid #667eea;
                            color: #667eea;
                            font-weight: 600;
                            padding: 15px 30px;
                            transition: all 0.3s ease;
                            position: relative;
                            overflow: hidden;
                        ">
                    <i class="fas fa-shopping-cart me-2"></i>
                    Pesan Sekarang
                    <i class="fas fa-arrow-right ms-2"></i>
                </button>
            </div>
        </div>
    `;
    
    // Add hover effects
    const card = col.querySelector('.service-card');
    const icon = col.querySelector('.service-icon');
    const button = col.querySelector('.btn-order');
    
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px)';
        this.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15)';
        if (icon) icon.style.transform = 'scale(1.1)';
        if (button) {
            button.style.background = iconGradient;
            button.style.color = 'white';
            button.style.transform = 'translateY(-2px)';
        }
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
        if (icon) icon.style.transform = 'scale(1)';
        if (button) {
            button.style.background = 'transparent';
            button.style.color = '#667eea';
            button.style.transform = 'translateY(0)';
        }
    });
    
    return col;
}

// ENHANCED FILTER SYSTEM - COMPLETELY FIXED VERSION
function ensureFilterButtonsHaveDataAttributes() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const buttonMappings = [
        { text: 'Semua', filter: 'all' },
        { text: 'Streaming', filter: 'streaming' },
        { text: 'Musik', filter: 'music' },
        { text: 'Design', filter: 'design' },
        { text: 'AI Tools', filter: 'ai' }
    ];
    
    console.log('🔧 Setting up filter button attributes...');
    
    filterButtons.forEach(btn => {
        const text = btn.textContent.trim();
        const mapping = buttonMappings.find(m => m.text === text);
        if (mapping) {
            btn.setAttribute('data-filter', mapping.filter);
            console.log(`🏷️ Button "${text}" → data-filter="${mapping.filter}"`);
        }
    });
}

function initFilterSystem() {
    console.log('🔧 Initializing enhanced filter system...');
    
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    if (filterButtons.length === 0) {
        console.warn('❌ No filter buttons found');
        return;
    }
    
    // Ensure buttons have proper data-filter attributes
    ensureFilterButtonsHaveDataAttributes();
    
    // Add click event to each filter button
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('🎯 Filter button clicked:', this.textContent);
            
            // Remove active class from all buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get filter value from data-filter
            const filter = this.getAttribute('data-filter');
            console.log('🔍 Applying filter:', filter);
            
            // Apply filter with animation
            filterServices(filter);
            
            // Add button click animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });
    
    // Debug: Log all service categories after a delay
    setTimeout(() => {
        const serviceCards = document.querySelectorAll('#servicesContainer [data-category]');
        console.log('📊 Found', serviceCards.length, 'service cards with categories:');
        serviceCards.forEach((card, index) => {
            const category = card.getAttribute('data-category');
            const serviceName = card.querySelector('.service-title')?.textContent || 'Unknown';
            console.log(`  ${index + 1}. "${serviceName}" → category: "${category}"`);
        });
    }, 1000);
    
    console.log('✅ Filter system initialized with', filterButtons.length, 'buttons');
}

// ENHANCED FILTER SERVICES FUNCTION - COMPLETELY REWRITTEN
function filterServices(selectedCategory) {
    console.log('🎯 Starting filter for category:', selectedCategory);
    
    const serviceCards = document.querySelectorAll('#servicesContainer .col-lg-4');
    
    if (serviceCards.length === 0) {
        console.warn('❌ No service cards found to filter');
        showNotification('⚠️ Tidak ada layanan yang ditemukan', 'warning');
        return;
    }
    
    let visibleCount = 0;
    const hiddenCards = [];
    const visibleCards = [];
    
    // Remove any existing empty state first
    removeEmptyFilterState();
    
    serviceCards.forEach((card, index) => {
        const serviceCategory = card.getAttribute('data-category') || '';
        const serviceName = card.querySelector('.service-title')?.textContent || 'Unknown';
        
        console.log(`📝 Checking: "${serviceName}" | Card Category: "${serviceCategory}" | Filter: "${selectedCategory}"`);
        
        // Enhanced category matching
        const shouldShow = shouldShowServiceFixed(selectedCategory, serviceCategory);
        
        console.log(`   → Result: ${shouldShow ? '✅ SHOW' : '❌ HIDE'}`);
        
        if (shouldShow) {
            visibleCount++;
            visibleCards.push({ card, index, name: serviceName });
            
            // Show card with staggered animation
            card.style.display = 'block';
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px) scale(0.9)';
            
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0) scale(1)';
                card.style.transition = 'all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            }, index * 100);
        } else {
            hiddenCards.push({ card, name: serviceName });
            
            // Hide card with animation
            card.style.opacity = '0';
            card.style.transform = 'translateY(-20px) scale(0.8)';
            card.style.transition = 'all 0.3s ease-out';
            
            setTimeout(() => {
                card.style.display = 'none';
            }, 300);
        }
    });
    
    // Debug logging
    console.log('📊 Filter Results:');
    console.log(`   Visible: ${visibleCount} services`);
    console.log(`   Hidden: ${hiddenCards.length} services`);
    console.log('   Visible services:', visibleCards.map(v => v.name));
    console.log('   Hidden services:', hiddenCards.map(h => h.name));
    
    // Show filter result notification and empty state
    setTimeout(() => {
        const categoryDisplayNames = {
            'all': 'Semua Layanan',
            'streaming': 'Layanan Streaming',
            'music': 'Layanan Musik',
            'design': 'Layanan Design',
            'ai': 'AI Tools'
        };
        
        const displayName = categoryDisplayNames[selectedCategory] || selectedCategory;
        
        if (visibleCount === 0) {
            console.warn(`❌ No services found for category: ${selectedCategory}`);
            showNotification(`😔 Tidak ada layanan dalam kategori "${displayName}"`, 'warning');
            showEmptyFilterState(displayName, selectedCategory);
        } else {
            console.log(`✅ Showing ${visibleCount} services for category: ${selectedCategory}`);
            showNotification(`🎯 Menampilkan ${visibleCount} layanan: ${displayName}`, 'success');
        }
    }, 600);
    
    console.log(`📊 Filter completed: ${visibleCount}/${serviceCards.length} services visible`);
}

// COMPLETELY REWRITTEN CATEGORY MATCHING LOGIC
function shouldShowServiceFixed(selectedCategory, serviceCategory) {
    const category = (selectedCategory || '').toLowerCase().trim();
    const serviceCat = (serviceCategory || '').toLowerCase().trim();
    
    console.log(`   🔍 Matching: filter="${category}" vs service="${serviceCat}"`);
    
    // Show all if "all" selected
    if (category === 'all' || category === 'semua') {
        console.log('   → Show all selected');
        return true;
    }
    
    // Empty category handling
    if (!serviceCat) {
        console.log('   → Empty service category, showing in all');
        return category === 'all';
    }
    
    // Direct exact match
    if (serviceCat === category) {
        console.log('   → Exact match found');
        return true;
    }
    
    // Category mapping with comprehensive variations
    const categoryMappings = {
        'streaming': ['streaming', 'video', 'film', 'movie', 'netflix', 'youtube', 'disney', 'hotstar'],
        'music': ['music', 'musik', 'audio', 'song', 'spotify', 'apple music', 'youtube music'],
        'design': ['design', 'graphic', 'creative', 'art', 'canva', 'photoshop', 'figma'],
        'ai': ['ai', 'artificial', 'intelligence', 'bot', 'gpt', 'chatgpt', 'openai']
    };
    
    const mappings = categoryMappings[category] || [];
    const hasMapping = mappings.some(mapping => {
        const match = serviceCat.includes(mapping) || mapping.includes(serviceCat);
        if (match) {
            console.log(`   → Mapping match: "${serviceCat}" contains "${mapping}"`);
        }
        return match;
    });
    
    if (!hasMapping) {
        console.log(`   → No mapping found for category "${category}" with service "${serviceCat}"`);
    }
    
    return hasMapping;
}

// Show empty state for filter
function showEmptyFilterState(categoryName, categoryKey) {
    removeEmptyFilterState(); // Remove existing
    
    const container = document.getElementById('servicesContainer');
    const emptyState = document.createElement('div');
    emptyState.className = 'col-12 empty-filter-state';
    emptyState.innerHTML = `
        <div class="text-center py-5" style="animation: fadeInUp 0.5s ease-out;">
            <div class="empty-icon mb-4" style="
                width: 100px;
                height: 100px;
                background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e0 100%);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto;
            ">
                <i class="fas fa-search fa-2x text-muted"></i>
            </div>
            <h4 class="text-muted mb-3">Belum Ada Layanan</h4>
            <p class="text-muted mb-4">
                Tidak ada layanan dalam kategori <strong>${categoryName}</strong> saat ini.<br>
                Coba pilih kategori lain atau hubungi kami untuk request layanan.
            </p>
            <div class="empty-actions">
                <button class="btn btn-outline-primary me-3" onclick="showAllServices()">
                    <i class="fas fa-th-large me-2"></i>Lihat Semua
                </button>
                <a href="https://wa.me/6281234567890?text=Halo, saya ingin request layanan ${categoryName}" 
                   class="btn btn-success" target="_blank">
                    <i class="fab fa-whatsapp me-2"></i>Request Layanan
                </a>
            </div>
        </div>
    `;
    
    container.appendChild(emptyState);
}

// Remove empty state
function removeEmptyFilterState() {
    const emptyState = document.querySelector('.empty-filter-state');
    if (emptyState) {
        emptyState.remove();
    }
}

// Show all services function
function showAllServices() {
    const allButton = document.querySelector('.filter-btn[data-filter="all"]');
    if (allButton) {
        allButton.click();
    } else {
        filterServices('all');
    }
}

// DEBUG FILTER FUNCTION - Call this to test
function debugFilterSystem() {
    console.log('🐛 DEBUGGING FILTER SYSTEM');
    console.log('========================');
    
    // 1. Check filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    console.log('Filter buttons found:', filterButtons.length);
    filterButtons.forEach((btn, index) => {
        console.log(`  ${index + 1}. "${btn.textContent}" → data-filter="${btn.getAttribute('data-filter')}"`);
    });
    
    // 2. Check service cards
    const serviceCards = document.querySelectorAll('#servicesContainer [data-category]');
    console.log('Service cards found:', serviceCards.length);
    serviceCards.forEach((card, index) => {
        const category = card.getAttribute('data-category');
        const name = card.querySelector('.service-title')?.textContent || 'Unknown';
        console.log(`  ${index + 1}. "${name}" → data-category="${category}"`);
    });
    
    // 3. Test each filter
    const categories = ['all', 'streaming', 'music', 'design', 'ai'];
    categories.forEach(cat => {
        console.log(`Testing filter: ${cat}`);
        const matchingCards = Array.from(serviceCards).filter(card => {
            const cardCategory = card.getAttribute('data-category');
            return shouldShowServiceFixed(cat, cardCategory);
        });
        console.log(`  → Would show ${matchingCards.length} cards:`, matchingCards.map(c => c.querySelector('.service-title')?.textContent));
    });
}

// ORDER BUTTONS
function initOrderButtons() {
    // Use event delegation for dynamically created buttons
    document.addEventListener('click', function(e) {
        if (e.target.closest('.btn-order')) {
            e.preventDefault();
            const button = e.target.closest('.btn-order');
            handleOrderClick(button);
        }
    });
    
    console.log('✅ Order buttons initialized');
}

// Handle order button click
async function handleOrderClick(button) {
    // Get service information
    const serviceCard = button.closest('.service-card');
    const serviceName = serviceCard.querySelector('.service-title').textContent;
    const servicePrice = serviceCard.querySelector('.price-tag').textContent;
    const serviceId = button.getAttribute('data-service-id') || serviceName.toLowerCase().replace(/\s+/g, '-');
    
    console.log('🛒 Order button clicked for:', serviceName);
    
    // Add loading state to button
    const originalText = button.innerHTML;
    button.innerHTML = `
        <span class="spinner-border spinner-border-sm me-2"></span>
        Processing...
    `;
    button.disabled = true;
    
    try {
        // Get customer information
        const customerData = await getCustomerInfo(serviceName, servicePrice);
        
        if (customerData) {
            // Process order
            await processOrder({
                serviceId,
                serviceName,
                servicePrice,
                ...customerData
            });
        }
    } catch (error) {
        console.error('Order error:', error);
        showNotification('Terjadi kesalahan saat memproses pesanan', 'error');
    } finally {
        // Reset button
        button.innerHTML = originalText;
        button.disabled = false;
    }
}

// Get customer information with modal
function getCustomerInfo(serviceName, servicePrice) {
    return new Promise((resolve) => {
        // Create order modal
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog modal-lg modal-dialog-centered">
                <div class="modal-content" style="border-radius: 20px; border: none;">
                    <div class="modal-header" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none;">
                        <h5 class="modal-title">
                            <i class="fas fa-shopping-cart me-2"></i>
                            Order Confirmation
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body p-4">
                        <!-- Service Summary -->
                        <div class="order-summary mb-4 p-3 rounded" style="background: #f8f9ff; border: 2px solid #667eea;">
                            <h6 class="text-primary mb-2">
                                <i class="fas fa-star me-2"></i>Service Details
                            </h6>
                            <div class="row">
                                <div class="col-md-8">
                                    <strong style="font-size: 1.1rem;">${serviceName}</strong>
                                </div>
                                <div class="col-md-4 text-end">
                                    <span class="badge bg-primary" style="font-size: 1rem; padding: 0.5rem 1rem;">
                                        ${servicePrice}
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Customer Form -->
                        <form id="customerOrderForm">
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-bold">
                                        <i class="fas fa-user me-1 text-primary"></i>
                                        Nama Lengkap *
                                    </label>
                                    <input type="text" class="form-control form-control-lg" id="customerName" required 
                                           style="border-radius: 10px;"
                                           placeholder="Masukkan nama lengkap">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-bold">
                                        <i class="fas fa-envelope me-1 text-primary"></i>
                                        Email Address *
                                    </label>
                                    <input type="email" class="form-control form-control-lg" id="customerEmail" required
                                           style="border-radius: 10px;"
                                           placeholder="nama@email.com">
                                </div>
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label fw-bold">
                                    <i class="fab fa-whatsapp me-1 text-success"></i>
                                    WhatsApp Number
                                </label>
                                <div class="input-group input-group-lg">
                                    <span class="input-group-text" style="background: #25d366; color: white;">
                                        +62
                                    </span>
                                    <input type="tel" class="form-control" id="customerPhone" 
                                           placeholder="812-3456-7890">
                                </div>
                                <small class="text-muted">Opsional - untuk konfirmasi pesanan lebih cepat</small>
                            </div>
                            
                            <div class="mb-4">
                                <label class="form-label fw-bold">
                                    <i class="fas fa-sticky-note me-1 text-warning"></i>
                                    Catatan Tambahan
                                </label>
                                <textarea class="form-control" id="customerNotes" rows="3"
                                          style="border-radius: 10px;"
                                          placeholder="Catatan khusus atau permintaan tambahan (opsional)"></textarea>
                            </div>
                            
                            <!-- Terms Agreement -->
                            <div class="form-check mb-3">
                                <input class="form-check-input" type="checkbox" id="agreeTerms" required>
                                <label class="form-check-label fw-bold" for="agreeTerms">
                                    Saya setuju dengan Terms & Conditions dan Privacy Policy
                                </label>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer border-0 p-4">
                        <button type="button" class="btn btn-secondary btn-lg me-2" data-bs-dismiss="modal">
                            Cancel
                        </button>
                        <button type="button" class="btn btn-primary btn-lg" id="confirmOrderBtn">
                            <i class="fas fa-paper-plane me-2"></i>Confirm Order
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        const modalInstance = new bootstrap.Modal(modal);
        modalInstance.show();
        
        // Handle form submission
        document.getElementById('confirmOrderBtn').addEventListener('click', () => {
            const form = document.getElementById('customerOrderForm');
            const name = document.getElementById('customerName').value.trim();
            const email = document.getElementById('customerEmail').value.trim();
            const phone = document.getElementById('customerPhone').value.trim();
            const notes = document.getElementById('customerNotes').value.trim();
            const agreed = document.getElementById('agreeTerms').checked;
            
            if (!form.checkValidity() || !agreed) {
                form.reportValidity();
                return;
            }
            
            modalInstance.hide();
            modal.addEventListener('hidden.bs.modal', () => {
                document.body.removeChild(modal);
            });
            
            resolve({ name, email, phone, notes });
        });
        
        // Handle cancel
        modal.addEventListener('hidden.bs.modal', () => {
            document.body.removeChild(modal);
            resolve(null);
        });
    });
}

// Process order
async function processOrder(orderData) {
    try {
        console.log('Processing order:', orderData);
        
        // Show processing notification
        showNotification('⏳ Memproses pesanan...', 'info');
        
        // Create WhatsApp message
        const whatsappText = `🛒 *PEMESANAN BARU*

📋 *Detail Pesanan:*
• Layanan: ${orderData.serviceName}
• Harga: ${orderData.servicePrice}

👤 *Data Customer:*
• Nama: ${orderData.name}
• Email: ${orderData.email}
${orderData.phone ? `• WhatsApp: +62${orderData.phone}` : ''}

${orderData.notes ? `📝 *Catatan:*\n${orderData.notes}\n\n` : ''}

Mohon diproses. Terima kasih! 🙏`;

        const whatsappURL = `https://wa.me/6281234567890?text=${encodeURIComponent(whatsappText)}`;
        
        // Show success modal
        setTimeout(() => {
            showSuccessModal({
                order_id: `PM-${Date.now()}`,
                customer_name: orderData.name,
                service_name: orderData.serviceName
            }, whatsappURL);
        }, 1500);
        
    } catch (error) {
        console.error('Process order error:', error);
        showNotification('Gagal memproses pesanan. Silakan coba lagi.', 'error');
    }
}

// Show success modal
function showSuccessModal(order, whatsappURL) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content text-center border-0" style="border-radius: 20px;">
                <div class="modal-header border-0" style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white;">
                    <h5 class="modal-title w-100">
                        <i class="fas fa-check-circle me-2"></i>Order Successful!
                    </h5>
                </div>
                <div class="modal-body p-4">
                    <div class="success-animation mb-3">
                        <i class="fas fa-check-circle text-success" style="font-size: 4rem; animation: bounce 1s;"></i>
                    </div>
                    
                    <h4 class="text-success mb-3">Pesanan Berhasil Dibuat!</h4>
                    
                    <div class="order-details bg-light p-3 rounded mb-4">
                        <p class="mb-2"><strong>Order ID:</strong> <code>${order.order_id}</code></p>
                        <p class="mb-2"><strong>Customer:</strong> ${order.customer_name}</p>
                        <p class="mb-0"><strong>Service:</strong> ${order.service_name}</p>
                    </div>
                    
                    <div class="alert alert-info">
                        <i class="fas fa-info-circle me-2"></i>
                        Tim kami akan memproses pesanan Anda dalam 1x24 jam. Anda akan dihubungi melalui WhatsApp untuk konfirmasi.
                    </div>
                    
                    <div class="d-grid gap-2">
                        <a href="${whatsappURL}" target="_blank" class="btn btn-success btn-lg">
                            <i class="fab fa-whatsapp me-2"></i>
                            Chat WhatsApp Sekarang
                        </a>
                        <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">
                            Tutup
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const modalInstance = new bootstrap.Modal(modal);
    modalInstance.show();
    
    // Clean up on modal close
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// TESTIMONIALS
function initTestimonials() {
    const testimonials = [
        {
            id: 1,
            name: "Ahmad Setiawan",
            role: "Content Creator",
            avatar: "A",
            rating: 5,
            text: "Pelayanan luar biasa! Netflix Premium yang saya beli masih aktif hingga sekarang. Support team-nya juga sangat responsif dan membantu. Highly recommended!"
        },
        {
            id: 2,
            name: "Sari Wijayanti",
            role: "Mahasiswa",
            avatar: "S",
            rating: 5,
            text: "Harga sangat terjangkau untuk mahasiswa seperti saya. Spotify Premium-nya berkualitas tinggi dan pengiriman instan. Terima kasih SIPREMIUM!"
        },
        {
            id: 3,
            name: "Rizki Maulana",
            role: "Digital Marketer",
            avatar: "R",
            rating: 5,
            text: "Sudah berlangganan Canva Pro lewat SIPREMIUM selama 6 bulan. Tidak ada masalah sama sekali. Harga jauh lebih murah dan kualitas tetap premium."
        }
    ];
    
    const track = document.getElementById('testimonialTrack');
    if (!track) return;
    
    let currentIndex = 0;
    
    // Create testimonial cards
    track.innerHTML = testimonials.map(testimonial => `
        <div class="testimonial-card">
            <div class="testimonial-content">
                <div class="testimonial-rating">
                    ${Array(testimonial.rating).fill('<i class="fas fa-star"></i>').join('')}
                </div>
                <p class="testimonial-text">"${testimonial.text}"</p>
                <div class="testimonial-author">
                    <div class="author-avatar">${testimonial.avatar}</div>
                    <div class="author-info">
                        <h5>${testimonial.name}</h5>
                        <p>${testimonial.role}</p>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
    
    // Auto-play testimonials
    let autoplayInterval = setInterval(() => {
        currentIndex = currentIndex === testimonials.length - 1 ? 0 : currentIndex + 1;
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
    }, 5000);
    
    // Pause on hover
    track.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
    track.addEventListener('mouseleave', () => {
        autoplayInterval = setInterval(() => {
            currentIndex = currentIndex === testimonials.length - 1 ? 0 : currentIndex + 1;
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
        }, 5000);
    });
    
    console.log('✅ Testimonials initialized');
}

// SCROLL EFFECTS
function initScrollEffects() {
    // Back to top button
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        });
        
        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
    
    console.log('✅ Scroll effects initialized');
}

// CONTACT SECTION
function initContactSection() {
    const contactButtons = document.querySelectorAll('#contact a[href*="wa.me"], #contact a[href*="tel:"], #contact a[href*="mailto:"]');
    
    contactButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href.includes('wa.me')) {
                e.preventDefault();
                showWhatsAppConfirmation();
            }
        });
    });
    
    console.log('✅ Contact section initialized');
}

// NOTIFICATION SYSTEM
function showNotification(message, type = 'info', duration = 4000) {
    // Remove existing notifications
    document.querySelectorAll('.notification-custom').forEach(notif => notif.remove());
    
    const notification = document.createElement('div');
    notification.className = 'notification-custom';
    
    const icons = {
        info: 'fas fa-info-circle',
        success: 'fas fa-check-circle', 
        warning: 'fas fa-exclamation-triangle',
        error: 'fas fa-times-circle'
    };
    
    const colors = {
        info: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        success: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
        warning: 'linear-gradient(135deg, #ffc107 0%, #fd7e14 100%)',
        error: 'linear-gradient(135deg, #dc3545 0%, #e83e8c 100%)'
    };
    
    notification.innerHTML = `
        <div class="alert alert-dismissible fade show" style="
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            min-width: 320px;
            max-width: 400px;
            border: none;
            border-radius: 15px;
            background: ${colors[type]};
            color: white;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            animation: slideInRight 0.4s ease-out;
        ">
            <div class="d-flex align-items-center">
                <i class="${icons[type]} me-3" style="font-size: 1.2rem;"></i>
                <div class="flex-grow-1">${message}</div>
                <button type="button" class="btn-close btn-close-white ms-2" data-bs-dismiss="alert"></button>
            </div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove
    setTimeout(() => {
        if (notification && notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.4s ease-in';
            setTimeout(() => {
                if (notification && notification.parentNode) {
                    notification.remove();
                }
            }, 400);
        }
    }, duration);
}

// ADD CSS ANIMATIONS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes bounce {
        0%, 20%, 53%, 80%, 100% {
            transform: translateY(0);
        }
        40%, 43% {
            transform: translateY(-20px);
        }
        70% {
            transform: translateY(-10px);
        }
        90% {
            transform: translateY(-4px);
        }
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes pulse {
        0% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.05);
        }
        100% {
            transform: scale(1);
        }
    }
    
    .notification-custom .alert:hover {
        transform: translateX(-5px);
        transition: transform 0.2s ease;
    }
    
    .filter-btn.active {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
        color: white !important;
        border-color: #667eea !important;
        box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
    }
    
    .service-card {
        transform-origin: center;
    }
    
    .empty-filter-state {
        animation: fadeInUp 0.5s ease-out;
    }
    
    .contact-option:hover {
        transform: translateY(-5px);
        transition: transform 0.2s ease;
    }
`;
document.head.appendChild(style);

// EXPORT FUNCTIONS FOR GLOBAL ACCESS
window.openWhatsAppDirect = openWhatsAppDirect;
window.openWhatsAppWithMessage = openWhatsAppWithMessage;
window.loadServices = loadServices;
window.showAllServices = showAllServices;
window.filterServices = filterServices;
window.debugFilterSystem = debugFilterSystem;
window.scrollToServices = scrollToServices;
window.showWhatsAppConfirmation = showWhatsAppConfirmation;

console.log('✨ Complete Fixed SIPREMIUM homepage script with working hero buttons loaded successfully');
console.log('🐛 Debug functions available: debugFilterSystem(), filterServices(category)');
console.log('🎯 Hero button functions: scrollToServices(), showWhatsAppConfirmation()');
