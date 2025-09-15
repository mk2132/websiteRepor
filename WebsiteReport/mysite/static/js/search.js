
        
        function getStatusText(status) {
            const statusMap = {
                'active': 'Hoạt động',
                'inactive': 'Không hoạt động',
                'leave': 'Nghỉ phép'
            };
            return statusMap[status] || status;
        }

        function getStatusClass(status) {
            const classMap = {
                'active': 'status-active',
                'inactive': 'status-inactive',
                'leave': 'status-leave'
            };
            return classMap[status] || 'status-active';
        }

        function openSearchOverlay() {
            document.getElementById('searchOverlay').classList.add('active');
            document.getElementById('searchInput').focus();
        }

        function closeSearchOverlay() {
            document.getElementById('searchOverlay').classList.remove('active');
            document.getElementById('searchInput').value = '';
            document.getElementById('userResults').innerHTML = '<div class="no-results">Nhập từ khóa để tìm kiếm người dùng</div>';
            document.getElementById('userDetail').classList.remove('active');
        }

        function searchUsers() {
            const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
            const resultsContainer = document.getElementById('userResults');
            
            if (!searchTerm) {
                resultsContainer.innerHTML = '<div class="no-results">Vui lòng nhập từ khóa tìm kiếm</div>';
                return;
            }

            // Hiển thị loading
            resultsContainer.innerHTML = `
                <div class="loading">
                    <div class="spinner"></div>
                    Đang tìm kiếm...
                </div>
            `;

            // Giả lập delay API
            setTimeout(() => {
                const filteredUsers = users.filter(user => 
                    user.username.toLowerCase().includes(searchTerm) 
                );

                if (filteredUsers.length === 0) {
                    resultsContainer.innerHTML = '<div class="no-results">Không tìm thấy người dùng nào</div>';
                } else {
                    resultsContainer.innerHTML = `
                        <table class="user-table">
                            <thead>
                                <tr>
                                    <th>Tên đăng nhập</th>
                                    <th>Email</th>
                                    <th>Ngày tạo</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${filteredUsers.map(user => `
                                    <tr onclick="showUserDetail(${user.id})">
                                        <td>${user.username}</td>
                                        <td>${user.email}</td>
                                        <td>${user.created_at}</td>
                                        <td>
                                            <span class="status-badge ${getStatusClass(user.is_active)}">
                                                ${getStatusText(user.is_active)}
                                            </span>
                                        </td>
                                        <td>
                                            <div class="table-actions">
                                                <button class="action-btn edit-btn" onclick="event.stopPropagation(); editUser(${user.id})">
                                                    ➕
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    `;
                }
            }, 800);
        }

        function editUser(userId) {
            const user = users.find(u => u.id === userId);
            const r = role
            const data = {
                role_id : role,
                user_id : user.id
            }
            fetch('/add_user_role/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCookie('csrftoken')
                },
                body: JSON.stringify(data)
            })
            .then(response => response.json())
            .then( data=> {
                console.log('Success:', data);
            })
            .catch(error => {
                console.error('Error:', error);
            });
            
            // if (user) {
            //     alert(`Chỉnh sửa thông tin người dùng: ${user.name}\n(Chức năng này chưa được triển khai)`);
            // }
        }
        function getCookie(name) {
            let cookieValue = null;
            if (document.cookie && document.cookie !== '') {
                const cookies = document.cookie.split(';');
                for (let i = 0; i < cookies.length; i++) {
                    const cookie = cookies[i].trim();
                    if (cookie.substring(0, name.length + 1) === (name + '=')) {
                        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                        break;
                    }
                }
            }
            return cookieValue;
        }

        // Xử lý sự kiện Enter trong ô tìm kiếm
        document.getElementById('searchInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchUsers();
            }
        });

        // Xử lý sự kiện ESC để đóng overlay
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeSearchOverlay();
            }
        });

        // Xử lý click bên ngoài overlay để đóng
        document.getElementById('searchOverlay').addEventListener('click', function(e) {
            if (e.target === this) {
                closeSearchOverlay();
            }
        });