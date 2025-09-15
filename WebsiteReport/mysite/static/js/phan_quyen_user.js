let currentUser = {
            name: 'Nguyễn Văn An',
            role: 'Quản trị viên',
            isAdmin: true
        };

        function selectUser(element, name, role, isAdmin = false) {
            // Remove active class from all user items
            document.querySelectorAll('.user-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // Add active class to clicked item
            element.classList.add('active');
            
            // Update current user data
            currentUser = { name, role, isAdmin };
            
            // Update selected user info
            document.getElementById('selectedUserName').textContent = name;
            document.getElementById('selectedUserRole').textContent = role;
            
            // Update role selector
            updateRoleSelector(role);
            
            // Show/hide admin controls
            const adminControls = document.getElementById('adminControls');
            if (isAdmin) {
                adminControls.style.display = 'block';
            } else {
                adminControls.style.display = 'none';
            }
            
            // Add fade-in animation to permission panel
            const permissionPanel = document.querySelector('.permission-panel');
            permissionPanel.style.animation = 'none';
            setTimeout(() => {
                permissionPanel.style.animation = 'fadeIn 0.5s ease-in';
            }, 10);
        }

        function updateRoleSelector(currentRole) {
            const roleOptions = document.querySelectorAll('.role-option');
            roleOptions.forEach(option => {
                option.classList.remove('selected');
            });
            
            // Select current role
            const roleMap = {
                'Người dùng': 'user',
                'Biên tập viên': 'editor', 
                'Điều phối viên': 'moderator',
                'Quản trị viên': 'admin'
            };
            
            const targetRole = roleMap[currentRole];
            if (targetRole) {
                const targetOption = document.querySelector(`[onclick*="${targetRole}"]`);
                if (targetOption) {
                    targetOption.classList.add('selected');
                }
            }
        }

        function selectRole(element, roleType) {
            // Remove selected class from all options
            document.querySelectorAll('.role-option').forEach(option => {
                option.classList.remove('selected');
            });
            
            // Add selected class to clicked option
            element.classList.add('selected');
            
            // Update role and permissions based on selection
            const roleMap = {
                'user': 'Người dùng',
                'editor': 'Biên tập viên',
                'moderator': 'Điều phối viên', 
                'admin': 'Quản trị viên'
            };
            
            const newRole = roleMap[roleType];
            currentUser.role = newRole;
            currentUser.isAdmin = (roleType === 'admin');
            
            // Update UI
            document.getElementById('selectedUserRole').textContent = newRole;
            
            // Show/hide admin controls
            const adminControls = document.getElementById('adminControls');
            if (roleType === 'admin') {
                adminControls.style.display = 'block';
                adminControls.style.animation = 'fadeIn 0.5s ease-in';
            } else {
                adminControls.style.display = 'none';
            }
            
            // Auto-update permissions based on role
            updatePermissionsByRole(roleType);
        }

        function updatePermissionsByRole(roleType) {
            const toggles = document.querySelectorAll('.toggle-switch');
            
            toggles.forEach(toggle => {
                const permissionRow = toggle.closest('.permission-row');
                const permissionName = permissionRow.querySelector('.permission-name').textContent;
                const permissionGroup = toggle.closest('.permission-group').querySelector('h4').textContent;
                
                // Reset all toggles
                toggle.classList.remove('active');
                
                // Set permissions based on role
                switch(roleType) {
                    case 'admin':
                        toggle.classList.add('active');
                        break;
                    case 'moderator':
                        if (permissionGroup.includes('Người dùng') || permissionName.includes('Xem')) {
                            toggle.classList.add('active');
                        }
                        break;
                    case 'editor':
                        if (permissionGroup.includes('Nội dung') || permissionName.includes('Xem')) {
                            toggle.classList.add('active');
                        }
                        break;
                    case 'user':
                        if (permissionName.includes('Xem nội dung') || permissionName.includes('Xem danh sách')) {
                            toggle.classList.add('active');
                        }
                        break;
                }
            });
        }

        function manageAdmins() {
            showNotification('🔧 Chức năng quản lý Admin khác đang được phát triển', 'info');
        }

        function systemMaintenance() {
            showNotification('⚙️ Đã kích hoạt chế độ bảo trì hệ thống', 'warning');
        }

        function viewLogs() {
            showNotification('📊 Đang tải nhật ký hệ thống...', 'info');
        }

        function emergencyMode() {
            if (confirm('⚠️ Bạn có chắc chắn muốn kích hoạt chế độ khẩn cấp?\nChế độ này sẽ tạm dừng tất cả hoạt động của hệ thống.')) {
                showNotification('🚨 Đã kích hoạt chế độ khẩn cấp!', 'error');
            }
        }

        function showNotification(message, type = 'success') {
            // Create notification element
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 10px;
                color: white;
                font-weight: 500;
                z-index: 1000;
                animation: slideIn 0.3s ease-out;
                max-width: 300px;
            `;
            
            // Set color based on type
            const colors = {
                success: 'linear-gradient(45deg, #10b981, #34d399)',
                error: 'linear-gradient(45deg, #ef4444, #f87171)', 
                warning: 'linear-gradient(45deg, #f59e0b, #fbbf24)',
                info: 'linear-gradient(45deg, #3b82f6, #60a5fa)'
            };
            
            notification.style.background = colors[type];
            notification.textContent = message;
            
            // Add to page
            document.body.appendChild(notification);
            
            // Remove after 3 seconds
            setTimeout(() => {
                notification.style.animation = 'slideOut 0.3s ease-in';
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }, 3000);
        }

        // Add notification animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);

        function togglePermission(element) {
            element.classList.toggle('active');
            
            // Add a small bounce animation
            element.style.transform = 'scale(0.95)';
            setTimeout(() => {
                element.style.transform = 'scale(1)';
            }, 100);
        }

        function savePermissions() {
            // Show success message with animation
            const btn = event.target;
            const originalText = btn.innerHTML;
            btn.innerHTML = '✅ Đã lưu!';
            btn.style.background = 'linear-gradient(45deg, #10b981, #34d399)';
            
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.background = 'linear-gradient(45deg, #4f46e5, #7c3aed)';
            }, 2000);
        }

        function resetPermissions() {
            // Reset permissions based on current selected role
            const selectedRole = document.querySelector('.role-option.selected');
            if (selectedRole) {
                const roleType = selectedRole.getAttribute('onclick').match(/'(\w+)'/)[1];
                updatePermissionsByRole(roleType);
            }
        }

        // Search functionality
        // document.getElementById('searchBox').addEventListener('input', function(e) {
        //     const searchTerm = e.target.value.toLowerCase();
        //     const userItems = document.querySelectorAll('.user-item');
            
        //     userItems.forEach(item => {
        //         const userName = item.querySelector('.user-name').textContent.toLowerCase();
        //         const userRole = item.querySelector('.user-role').textContent.toLowerCase();
                
        //         if (userName.includes(searchTerm) || userRole.includes(searchTerm)) {
        //             item.style.display = 'flex';
        //             item.style.animation = 'fadeIn 0.3s ease-in';
        //         } else {
        //             item.style.display = 'none';
        //         }
        //     });
        // });

        // Add hover effects to permission rows
        document.querySelectorAll('.permission-row').forEach(row => {
            row.addEventListener('mouseenter', function() {
                this.style.background = 'rgba(79, 70, 229, 0.05)';
                this.style.transform = 'translateX(5px)';
            });
            
            row.addEventListener('mouseleave', function() {
                this.style.background = 'transparent';
                this.style.transform = 'translateX(0)';
            });
        });