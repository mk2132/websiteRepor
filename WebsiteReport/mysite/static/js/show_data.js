

// Dữ liệu mẫu
        // const sampleData = [
        //     { id: 1, name: "Nguyễn Văn An", email: "an.nguyen@company.com", department: "IT", age: 28, salary: 15000000, status: "active", joinDate: "2023-01-15" },
        //     { id: 2, name: "Trần Thị Bình", email: "binh.tran@company.com", department: "Marketing", age: 32, salary: 12000000, status: "active", joinDate: "2022-03-20" },
        //     { id: 3, name: "Lê Văn Cường", email: "cuong.le@company.com", department: "Sales", age: 29, salary: 13500000, status: "inactive", joinDate: "2023-05-10" },
        //     { id: 4, name: "Phạm Thị Dung", email: "dung.pham@company.com", department: "HR", age: 35, salary: 14000000, status: "active", joinDate: "2021-08-12" },
        //     { id: 5, name: "Hoàng Văn Em", email: "em.hoang@company.com", department: "Finance", age: 27, salary: 16000000, status: "pending", joinDate: "2023-09-05" },
        //     { id: 6, name: "Ngô Thị Phương", email: "phuong.ngo@company.com", department: "IT", age: 30, salary: 17000000, status: "active", joinDate: "2022-11-18" },
        //     { id: 7, name: "Đặng Văn Giang", email: "giang.dang@company.com", department: "Marketing", age: 26, salary: 11000000, status: "active", joinDate: "2023-02-28" },
        //     { id: 8, name: "Vũ Thị Hà", email: "ha.vu@company.com", department: "Sales", age: 31, salary: 13000000, status: "inactive", joinDate: "2022-07-14" },
        //     { id: 9, name: "Bùi Văn Inh", email: "inh.bui@company.com", department: "HR", age: 33, salary: 14500000, status: "active", joinDate: "2021-12-03" },
        //     { id: 10, name: "Lý Thị Khánh", email: "khanh.ly@company.com", department: "Finance", age: 29, salary: 15500000, status: "pending", joinDate: "2023-06-22" },
        //     { id: 11, name: "Đinh Văn Long", email: "long.dinh@company.com", department: "IT", age: 34, salary: 18000000, status: "active", joinDate: "2021-04-07" },
        //     { id: 12, name: "Huỳnh Thị Mai", email: "mai.huynh@company.com", department: "Marketing", age: 25, salary: 10500000, status: "active", joinDate: "2023-08-15" },
        //     { id: 13, name: "Phan Văn Nam", email: "nam.phan@company.com", department: "Sales", age: 36, salary: 14800000, status: "active", joinDate: "2020-10-30" },
        //     { id: 14, name: "Võ Thị Oanh", email: "oanh.vo@company.com", department: "HR", age: 28, salary: 13200000, status: "inactive", joinDate: "2022-12-11" },
        //     { id: 15, name: "Trương Văn Phúc", email: "phuc.truong@company.com", department: "Finance", age: 37, salary: 19000000, status: "active", joinDate: "2020-01-20" }
        // ];

        let currentData = [...list_users];
        let filteredData = [...list_users];
        let currentPage = 1;
        const itemsPerPage = 10;

        // Hàm định dạng tiền tệ
        function formatCurrency(amount) {
            return new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND'
            }).format(amount);
        }

        // Hàm định dạng ngày
        function formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('vi-VN');
        }

        // Hàm định dạng trạng thái
        function formatStatus(status) {
            const statusMap = {
                'active': '✅ Hoạt động',
                'inactive': '❌ Không hoạt động',
                'pending': '⏳ Chờ duyệt'
            };
            return statusMap[status] || status;
        }

        // Hàm hiển thị dữ liệu
        function displayData(data, page = 1) {
            const startIndex = (page - 1) * itemsPerPage;
            const endIndex = startIndex + itemsPerPage;
            const pageData = data.slice(startIndex, endIndex);

            const tableBody = document.getElementById('tableBody');
            
            if (pageData.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="8" class="no-data">📭 Không có dữ liệu để hiển thị</td></tr>';
                return;
            }

            tableBody.innerHTML = pageData.map((item,index) => `
                <tr>
                    <td><strong>${index + 1}</strong></td>
                    <td><strong>${item.username}</strong></td>
                    <td>${item.email}</td>
                    <td>${item.full_name}</td>
                    <td><span style="background: #e6fffa; color: #065f46; padding: 4px 8px; border-radius: 5px; font-size: 0.8rem; font-weight: 600;">${item.phong_doi}</span></td>
                    <td>${item.created_at}</td>
                    <td>${item.create_by}</td>
                    <td>
                        <div style="display: flex; gap: 8px; justify-content: center;">
                            
                            
                            <a href="?data=data_user&edit_user=${item.id}" class="add-btn" id="addDataBtn">
                                
                                ✏️
                                
                            </a>
                            <button class="action-btn delete-btn" onclick="deleteRecord(${item.id})" name="select_user" value="${item.id}"  title="Xóa">
                                🗑️
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');

            updateStats(data.length, page);
            createPagination(data.length, page);
        }

        // Hàm cập nhật thống kê
        function updateStats(totalFiltered, page) {
            document.getElementById('totalRecords').textContent = list_users.length;
            document.getElementById('filteredRecords').textContent = totalFiltered;
            document.getElementById('currentPage').textContent = page;
            document.getElementById('totalPages').textContent = Math.ceil(totalFiltered / itemsPerPage) || 1;
        }

        // Hàm tạo phân trang
        function createPagination(totalItems, currentPageNum) {
            const totalPages = Math.ceil(totalItems / itemsPerPage);
            const pagination = document.getElementById('pagination');
            
            if (totalPages <= 1) {
                pagination.innerHTML = '';
                return;
            }

            let paginationHTML = '';

            // Nút Previous
            if (currentPageNum > 1) {
                paginationHTML += `<button class="page-btn" onclick="goToPage(${currentPageNum - 1})">‹ Trước</button>`;
            }

            // Các nút số trang
            for (let i = 1; i <= totalPages; i++) {
                if (i === currentPageNum) {
                    paginationHTML += `<button class="page-btn active">${i}</button>`;
                } else if (i === 1 || i === totalPages || (i >= currentPageNum - 2 && i <= currentPageNum + 2)) {
                    paginationHTML += `<button class="page-btn" onclick="goToPage(${i})">${i}</button>`;
                } else if (i === currentPageNum - 3 || i === currentPageNum + 3) {
                    paginationHTML += `<span style="padding: 10px 5px;">...</span>`;
                }
            }

            // Nút Next
            if (currentPageNum < totalPages) {
                paginationHTML += `<button class="page-btn" onclick="goToPage(${currentPageNum + 1})">Sau ›</button>`;
            }

            pagination.innerHTML = paginationHTML;
        }

        // Hàm chuyển trang
        function goToPage(page) {
            currentPage = page;
            displayData(filteredData, page);
        }

        // Hàm áp dụng bộ lọc
        function applyFilters() {
            const nameFilter = document.getElementById('nameFilter').value.toLowerCase();
            const departmentFilter = document.getElementById('departmentFilter').value.toLowerCase();
            
            // const statusFilter = document.getElementById('statusFilter').value;
            // const ageFilter = parseInt(document.getElementById('ageFilter').value) || 0;

            filteredData = list_users.filter(item => {
                const matchName = !nameFilter || item.full_name.toLowerCase().includes(nameFilter);
                const matchDepartment = !departmentFilter || item.phong_doi.toLowerCase().includes(departmentFilter) ;
                // const matchStatus = !statusFilter || item.status === statusFilter;
                // const matchAge = !ageFilter || item.age >= ageFilter;

                return matchName && matchDepartment ;
                // return matchName && matchDepartment && matchStatus && matchAge;
            });

            currentPage = 1;
            displayData(filteredData, currentPage);
            
            // // Hiệu ứng thông báo
            // const btn = event.target;
            // const originalText = btn.innerHTML;
            // btn.innerHTML = '✅ Đã lọc!';
            // btn.style.background = 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)';
            // setTimeout(() => {
            //     btn.innerHTML = originalText;
            //     btn.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
            // }, 1500);
        }

        // Hàm xóa bộ lọc
        function clearFilters() {
            document.getElementById('nameFilter').value = '';
            document.getElementById('departmentFilter').value = '';
            // document.getElementById('statusFilter').value = '';
            // document.getElementById('ageFilter').value = '';

            filteredData = [...list_users];
            currentPage = 1;
            displayData(filteredData, currentPage);

            // Hiệu ứng thông báo
            const btn = event.target;
            const originalText = btn.innerHTML;
            btn.innerHTML = '✅ Đã xóa!';
            btn.style.background = 'linear-gradient(135deg, #ed8936 0%, #dd6b20 100%)';
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.background = '#e2e8f0';
            }, 1500);
        }

        // Hàm tìm kiếm theo thời gian thực
        function setupRealTimeSearch() {
            const nameInput = document.getElementById('nameFilter');
            let searchTimeout;

            nameInput.addEventListener('input', function() {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    applyFilters();
                }, 300);
            });
        }

        // Khởi tạo ứng dụng
        function initApp() {
            const dataUser = url.searchParams.get('data');
            if (dataUser == 'data_user' ){
                console.log(1)
                displayData(list_users, 1);
            }
            setupRealTimeSearch();
        }

        // Chạy ứng dụng khi trang được tải
        window.addEventListener('load', initApp);

        // Xử lý phím Enter trong các input
        document.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                applyFilters();
            }
        });