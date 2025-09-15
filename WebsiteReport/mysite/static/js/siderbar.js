function toggleSidebar() {
            const sidebar = document.getElementById('sidebar');
            const toggleBtn = document.querySelector('.toggle-btn i');
            
            sidebar.classList.toggle('collapsed');
            
            if (sidebar.classList.contains('collapsed')) {
                toggleBtn.className = 'fas fa-chevron-right';
            } else {
                toggleBtn.className = 'fas fa-chevron-left';
            }
        }

        function toggleMobileSidebar() {
            const sidebar = document.getElementById('sidebar');
            sidebar.classList.toggle('open');
        }

        function setActive(element) {
            document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
            element.classList.add('active');
            localStorage.setItem('activeNav', element.getAttribute('href'));
            
            
            
        }
        function logout() {
            // Xóa activeSubmenu khỏi localStorage
            localStorage.removeItem('activeSubmenu');
            
            // Xóa các lớp active trên giao diện (nếu cần)
            document.querySelectorAll('.submenu-item').forEach(item => item.classList.remove('active'));
            document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active'));
            
            // Chuyển hướng về trang đăng nhập
            window.location.href = '/login';
        }

        function setActiveSubmenu(element) {
            document.querySelectorAll('.submenu-item').forEach(item => item.classList.remove('active'));
            element.classList.add('active');
            localStorage.setItem('activeSubmenu', element.getAttribute('href'));
            let parentLink = element.closest('.has-submenu').querySelector('.nav-link');
            if (parentLink) setActive(parentLink);
        }
        
        window.onload = function() {
            const activeUrl = localStorage.getItem('activeNav');
            const activeSubmenuUrl = localStorage.getItem('activeSubmenu');
            // Xử lý active cho .nav-link
            // let activeElement = document.getElementById("someId");
            if (activeUrl) {
                setActive(activeElement);
                localStorage.removeItem('activeSubmenu');
            } 
            else {
                // Nếu không có activeNav, đặt active cho thẻ đầu tiên mặc định
                let firstNavLink = document.querySelector('.nav-link');
                if (firstNavLink) setActive(firstNavLink);
                
            }
        
            // Xử lý active cho .submenu-item
            if (activeSubmenuUrl) {
                let activeSubmenuElement = document.querySelector(`a[href="${activeSubmenuUrl}"]`);
                if (activeSubmenuElement) setActiveSubmenu(activeSubmenuElement);
            }
        };

        // Close mobile sidebar when clicking outside
        document.addEventListener('click', function(event) {
            const sidebar = document.getElementById('sidebar');
            const mobileToggle = document.querySelector('.mobile-toggle');
            
            if (window.innerWidth <= 768) {
                if (!sidebar.contains(event.target) && !mobileToggle.contains(event.target)) {
                    sidebar.classList.remove('open');
                }
            }
        });

        // Handle window resize
        window.addEventListener('resize', function() {
            const sidebar = document.getElementById('sidebar');
            if (window.innerWidth > 768) {
                sidebar.classList.remove('open');
            }
        });