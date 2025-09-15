// const taxpayers = [
//             { id: "001", name: "Nguyễn Văn A", department: "Phòng Kế toán", status: "Đã nộp" },
//             { id: "002", name: "Trần Thị B", department: "Phòng Hành chính", status: "Chưa nộp" },
//             { id: "003", name: "Lê Văn C", department: "Phòng Thuế", status: "Đang xử lý" },
//             { id: "004", name: "Phạm Thị D", department: "Phòng Kế toán", status: "Đã nộp" },
//             { id: "005", name: "Hoàng Văn E", department: "Phòng Hành chính", status: "Chưa nộp" },
//             { id: "006", name: "Ngô Thị F", department: "Phòng Thuế", status: "Đang xử lý" },
//             { id: "007", name: "Đinh Văn G", department: "Phòng Kế toán", status: "Đã nộp" },
//             { id: "008", name: "Bùi Thị H", department: "Phòng Hành chính", status: "Chưa nộp" },
//             { id: "009", name: "Vũ Văn I", department: "Phòng Thuế", status: "Đang xử lý" },
//             { id: "010", name: "Lý Thị K", department: "Phòng Kế toán", status: "Đã nộp" },
//             { id: "011", name: "Trương Văn L", department: "Phòng Hành chính", status: "Chưa nộp" },
//             { id: "012", name: "Phan Thị M", department: "Phòng Thuế", status: "Đang xử lý" },
//             { id: "013", name: "Hà Văn N", department: "Phòng Kế toán", status: "Đã nộp" }
//         ];

        const itemsPerPage = 10;
        let currentPage = 1;
        let filteredData = [...list_pq];

        // Hàm hiển thị dữ liệu
        function displayTable(data, page) {
            const tableBody = document.getElementById('tableBody');
            tableBody.innerHTML = '';
            const start = (page - 1) * itemsPerPage;
            const end = start + itemsPerPage;
            const paginatedData = data.slice(start, end);

            paginatedData.forEach((taxpayer, index)=> {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${taxpayer.title_phieu_pq}</td>
                    <td>${taxpayer.create_at}</td>
                    <td>${taxpayer.create_by}</td>
                    <td>${taxpayer.status === 0 ? 'Chưa chuyển xử lý': taxpayer.status === 1 ? 'Trình ký': taxpayer.status === 2 ? 'Chuyển phân quyền': 'Đã xử lý xong'}</td>
                    <td class="action-buttons">
                        <button class="process-btn" onclick="signered('${taxpayer.id}')">ký</button>
                        <button class="process-btn" onclick="processTaxpayer('${taxpayer.id}')">Trình ký</button>
                        <button class="view-btn" onclick="viewTaxpayer('${taxpayer.file_content}')">Xem</button>
                        <button class="delete-btn" onclick="deleteTaxpayer('${taxpayer.id}')">Xóa</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });

            renderPagination(data.length);
        }

        function signered(id_phieu_pq){
            fetch(`/show_phieu_pq?action=signed&id=${encodeURIComponent(id_phieu_pq)}`)
                .then(response => response.json())
                .then(data => console.log(data));
        }
        // Hàm render phân trang
        function renderPagination(totalItems) {
            const pagination = document.getElementById('pagination');
            if (pagination){
                pagination.innerHTML = '';
            }
            const pageCount = Math.ceil(totalItems / itemsPerPage);

            // Nút Previous
            const prevButton = document.createElement('button');
            prevButton.textContent = 'Trước';
            prevButton.disabled = currentPage === 1;
            prevButton.onclick = () => {
                if (currentPage > 1) {
                    currentPage--;
                    filterTable(currentPage);
                }
            };
            if(pagination){

                pagination.appendChild(prevButton);
            }

            // Các nút số trang
            for (let i = 1; i <= pageCount; i++) {
                const pageButton = document.createElement('button');
                pageButton.textContent = i;
                pageButton.className = i === currentPage ? 'active' : '';
                pageButton.onclick = () => {
                    currentPage = i;
                    filterTable(currentPage);
                };
                if(pagination){
                    pagination.appendChild(pageButton);
                }
            }

            // Nút Next
            const nextButton = document.createElement('button');
            nextButton.textContent = 'Tiếp';
            nextButton.disabled = currentPage === pageCount;
            nextButton.onclick = () => {
                if (currentPage < pageCount) {
                    currentPage++;
                    filterTable(currentPage);
                }
            };
            if(pagination){
                pagination.appendChild(nextButton);
            }
        }

        // Hàm lọc và tìm kiếm
        function filterTable(page = 1) {
            currentPage = page;
            const searchValue = document.getElementById('searchInput').value.toLowerCase();
            const departmentValue = document.getElementById('departmentFilter').value;
            const statusValue = document.getElementById('statusFilter').value;

            filteredData = list_pq.filter(taxpayer => {
                const matchesSearch = taxpayer.name.toLowerCase().includes(searchValue) || 
                                    taxpayer.id.toLowerCase().includes(searchValue);
                const matchesDepartment = departmentValue === '' || taxpayer.department === departmentValue;
                const matchesStatus = statusValue === '' || taxpayer.status === statusValue;
                return matchesSearch && matchesDepartment && matchesStatus;
            });

            displayTable(filteredData, currentPage);
        }

        // Hàm xử lý action
        function processTaxpayer(id) {
            alert(`Xử lý người nộp thuế với mã số: ${id}`);
        }

        function viewTaxpayer(taxpayerId) {
            const pdfViewer = document.getElementById('pdfViewer');
            const pdfModal = document.getElementById('pdfModal');
            
            if (!pdfViewer || !pdfModal) {
                alert('Lỗi: Không tìm thấy phần tử modal hoặc iframe để hiển thị PDF.');
                return;
            }

            fetch(taxpayerId)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('File PDF không tồn tại');
                    }
                    return response.blob();
                })
                .then(blob => {
                    const url = URL.createObjectURL(blob);
                    pdfViewer.src = url;
                    pdfModal.style.display = 'flex';
                })
                .catch(error => {
                    alert('Lỗi khi hiển thị file PDF: ' + error.message);
                });
            }
            function closeModal() {
            const pdfModal = document.getElementById('pdfModal');
            const pdfViewer = document.getElementById('pdfViewer');
            if (pdfModal && pdfViewer) {
                pdfModal.style.display = 'none';
                const context = pdfViewer.getContext('2d');
                context.clearRect(0, 0, pdfViewer.width, pdfViewer.height);
            } else {
                console.error('Không tìm thấy phần tử modal hoặc canvas khi đóng modal');
            }
        }
        function deleteTaxpayer(id) {
            if (confirm(`Bạn có chắc muốn xóa người nộp thuế với mã số: ${id}?`)) {
                const index = list_pq.findIndex(t => t.id === id);
                if (index !== -1) {
                    list_pq.splice(index, 1);
                    filterTable(currentPage);
                }
            }
        }

        // Khởi tạo bảng và phân trang
        displayTable(list_pq, currentPage);