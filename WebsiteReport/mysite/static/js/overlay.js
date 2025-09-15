 // Modal configurations
        const modalConfigs = {
            edit_pd: {
                title: '👤 Chỉnh Sửa Hồ Sơ',
                headerClass: '',
                content: `
                    <div class="form-container_overlay">
                        <div class="form-column">
                            <h3>Thông Tin Cá Nhân</h3>
                            <div class="form-group">
                                <label for="fullName">Họ và tên <span class="required">*</span></label>
                                <input type="text" id="fullName" class="form-input" placeholder="Nhập họ và tên" required value="">
                            </div>
                            <div class="form-group">
                                <label for="email">Email <span class="required">*</span></label>
                                <input type="email" id="email" class="form-input" placeholder="example@email.com" required>
                            </div>
                            <div class="form-group">
                                <label for="phone">Số điện thoại</label>
                                <input type="tel" id="phone" class="form-input" placeholder="0123 456 789">
                            </div>
                            <div class="form-group">
                                <label for="birthDate">Ngày sinh</label>
                                <input type="date" id="birthDate" class="form-input">
                            </div>
                        </div>
                        <div class="form-column">
                            <h3>Thông Tin Công Việc</h3>
                            <div class="form-group">
                                <label for="company">Công ty</label>
                                <input type="text" id="company" class="form-input" placeholder="Tên công ty">
                            </div>
                            <div class="form-group">
                                <label for="position">Vị trí</label>
                                <input type="text" id="position" class="form-input" placeholder="Chức vụ">
                            </div>
                            <div class="form-group">
                                <label for="department">Phòng ban</label>
                                <select id="department" class="form-input">
                                    <option value="">Chọn phòng ban</option>
                                    <option value="it">Công nghệ thông tin</option>
                                    <option value="hr">Nhân sự</option>
                                    <option value="finance">Tài chính</option>
                                    <option value="marketing">Marketing</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="notes">Ghi chú</label>
                                <textarea id="notes" class="form-input" placeholder="Thông tin bổ sung..."></textarea>
                            </div>
                        </div>
                    </div>
                `,
                footer: `
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">❌ Hủy</button>
                    <button type="button" class="btn btn-primary" onclick="saveProfile()">💾 Lưu Hồ Sơ</button>
                `
            },
            profile: {
                title: '👤 Chỉnh Sửa Hồ Sơ',
                headerClass: '',
                content: `
                    <div class="form-container_overlay">
                        <div class="form-column">
                            <h3>Thông Tin Cá Nhân</h3>
                            <div class="form-group">
                                <label for="fullName">Họ và tên <span class="required">*</span></label>
                                <input type="text" id="fullName" class="form-input" placeholder="Nhập họ và tên" required>
                            </div>
                            <div class="form-group">
                                <label for="email">Email <span class="required">*</span></label>
                                <input type="email" id="email" class="form-input" placeholder="example@email.com" required>
                            </div>
                            <div class="form-group">
                                <label for="phone">Số điện thoại</label>
                                <input type="tel" id="phone" class="form-input" placeholder="0123 456 789">
                            </div>
                            <div class="form-group">
                                <label for="birthDate">Ngày sinh</label>
                                <input type="date" id="birthDate" class="form-input">
                            </div>
                        </div>
                        <div class="form-column">
                            <h3>Thông Tin Công Việc</h3>
                            <div class="form-group">
                                <label for="company">Công ty</label>
                                <input type="text" id="company" class="form-input" placeholder="Tên công ty">
                            </div>
                            <div class="form-group">
                                <label for="position">Vị trí</label>
                                <input type="text" id="position" class="form-input" placeholder="Chức vụ">
                            </div>
                            <div class="form-group">
                                <label for="department">Phòng ban</label>
                                <select id="department" class="form-input">
                                    <option value="">Chọn phòng ban</option>
                                    <option value="it">Công nghệ thông tin</option>
                                    <option value="hr">Nhân sự</option>
                                    <option value="finance">Tài chính</option>
                                    <option value="marketing">Marketing</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="notes">Ghi chú</label>
                                <textarea id="notes" class="form-input" placeholder="Thông tin bổ sung..."></textarea>
                            </div>
                        </div>
                    </div>
                `,
                footer: `
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">❌ Hủy</button>
                    <button type="button" class="btn btn-primary" onclick="saveProfile()">💾 Lưu Hồ Sơ</button>
                `
            },
            settings: {
                title: '⚙️ Cài Đặt Hệ Thống',
                headerClass: 'success',
                content: `
                    <div class="form-container_overlay">
                        <div class="form-column">
                            <h3>Giao Diện</h3>
                            <div class="form-group">
                                <label for="theme">Chủ đề</label>
                                <select id="theme" class="form-input">
                                    <option value="light">Sáng</option>
                                    <option value="dark">Tối</option>
                                    <option value="auto">Tự động</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="language">Ngôn ngữ</label>
                                <select id="language" class="form-input">
                                    <option value="vi">Tiếng Việt</option>
                                    <option value="en">English</option>
                                    <option value="ja">日本語</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="timezone">Múi giờ</label>
                                <select id="timezone" class="form-input">
                                    <option value="Asia/Ho_Chi_Minh">Việt Nam (UTC+7)</option>
                                    <option value="Asia/Tokyo">Nhật Bản (UTC+9)</option>
                                    <option value="America/New_York">New York (UTC-5)</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-column">
                            <h3>Thông Báo</h3>
                            <div class="form-group">
                                <label>
                                    <input type="checkbox" checked> Thông báo email
                                </label>
                            </div>
                            <div class="form-group">
                                <label>
                                    <input type="checkbox" checked> Thông báo push
                                </label>
                            </div>
                            <div class="form-group">
                                <label>
                                    <input type="checkbox"> Thông báo SMS
                                </label>
                            </div>
                            <div class="form-group">
                                <label for="notificationTime">Giờ thông báo</label>
                                <input type="time" id="notificationTime" class="form-input" value="09:00">
                            </div>
                        </div>
                    </div>
                `,
                footer: `
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">❌ Hủy</button>
                    <button type="button" class="btn btn-success" onclick="saveSettings()">💾 Lưu Cài Đặt</button>
                `
            },
            notifications: {
                title: '🔔 Thông Báo Hệ Thống',
                headerClass: 'warning',
                content: `
                    <div class="alert alert-warning">
                        <span>⚠️</span>
                        <div>
                            <strong>Cảnh báo:</strong> Có 3 thông báo quan trọng cần xử lý.
                        </div>
                    </div>
                    <div class="form-container_overlay single-column">
                        <div class="form-column">
                            <h3>Thông Báo Mới Nhất</h3>
                            <table class="table">
                                <thead>
                                    <tr>
                                        <th>Loại</th>
                                        <th>Tiêu đề</th>
                                        <th>Thời gian</th>
                                        <th>Trạng thái</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>🔒 Bảo mật</td>
                                        <td>Đăng nhập từ thiết bị mới</td>
                                        <td>2 phút trước</td>
                                        <td><span style="color: #ef4444;">Chưa đọc</span></td>
                                    </tr>
                                    <tr>
                                        <td>📧 Email</td>
                                        <td>Có 5 email mới</td>
                                        <td>10 phút trước</td>
                                        <td><span style="color: #ef4444;">Chưa đọc</span></td>
                                    </tr>
                                    <tr>
                                        <td>⚡ Hệ thống</td>
                                        <td>Cập nhật phần mềm hoàn tất</td>
                                        <td>1 giờ trước</td>
                                        <td><span style="color: #10b981;">Đã đọc</span></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                `,
                footer: `
                    <button type="button" class="btn btn-secondary" onclick="markAllRead()">📋 Đánh dấu tất cả đã đọc</button>
                    <button type="button" class="btn btn-primary" onclick="closeModal()">✅ Đóng</button>
                `
            },
            confirm: {
                title: '⚠️ Xác Nhận Xóa',
                headerClass: 'danger',
                content: `
                    <div class="alert alert-danger">
                        <span>🚨</span>
                        <div>
                            <strong>Cảnh báo:</strong> Hành động này không thể hoàn tác!
                        </div>
                    </div>
                    <div class="form-container_overlay single-column">
                        <div class="form-column">
                            <p style="font-size: 16px; margin-bottom: 20px;">
                                Bạn có chắc chắn muốn xóa <strong>100 mục</strong> đã chọn không?
                            </p>
                            <p style="color: #6b7280; margin-bottom: 20px;">
                                Các mục bị xóa sẽ không thể khôi phục. Vui lòng kiểm tra kỹ trước khi tiếp tục.
                            </p>
                            <div class="form-group">
                                <label for="confirmText">Nhập "XOA" để xác nhận:</label>
                                <input type="text" id="confirmText" class="form-input" placeholder="Nhập XOA">
                            </div>
                        </div>
                    </div>
                `,
                footer: `
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">❌ Hủy</button>
                    <button type="button" class="btn btn-danger" onclick="confirmDelete()">🗑️ Xóa Vĩnh Viễn</button>
                `
            },
            data: {
                title: '📊 Thống Kê Dữ Liệu',
                headerClass: 'info',
                content: `
                    <div class="alert alert-info">
                        <span>ℹ️</span>
                        <div>
                            <strong>Thông tin:</strong> Dữ liệu được cập nhật lần cuối 5 phút trước.
                        </div>
                    </div>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-number">1,234</div>
                            <div class="stat-label">Tổng người dùng</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">567</div>
                            <div class="stat-label">Hoạt động hôm nay</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">89</div>
                            <div class="stat-label">Đơn hàng mới</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">98.5%</div>
                            <div class="stat-label">Tỷ lệ hoạt động</div>
                        </div>
                    </div>
                    <div class="form-container_overlay single-column">
                        <div class="form-column">
                            <h3>Chi Tiết Theo Tháng</h3>
                            <table class="table">
                                <thead>
                                    <tr>
                                        <th>Tháng</th>
                                        <th>Người dùng mới</th>
                                        <th>Doanh thu</th>
                                        <th>Tăng trưởng</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>Tháng 6</td>
                                        <td>234</td>
                                        <td>45,000,000đ</td>
                                        <td style="color: #10b981;">+12%</td>
                                    </tr>
                                    <tr>
                                        <td>Tháng 5</td>
                                        <td>189</td>
                                        <td>38,500,000đ</td>
                                        <td style="color: #10b981;">+8%</td>
                                    </tr>
                                    <tr>
                                        <td>Tháng 4</td>
                                        <td>156</td>
                                        <td>35,200,000đ</td>
                                        <td style="color: #ef4444;">-3%</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                `,
                footer: `
                    <button type="button" class="btn btn-secondary" onclick="exportData()">📥 Xuất Excel</button>
                    <button type="button" class="btn btn-info" onclick="refreshData()">🔄 Làm mới</button>
                    <button type="button" class="btn btn-primary" onclick="closeModal()">✅ Đóng</button>
                `
            }
        };

        function openModal(type, event) {
            const pd_id = event.target.getAttribute('data-product-id');
            const config = modalConfigs[type, pd_id];
            if (!config) return;

            const overlay = document.getElementById('overlay');
            const modalHeader = document.getElementById('modal-header');
            const modalTitle = document.getElementById('modal-title');
            const modalBody = document.getElementById('modal-body');
            const modalFooter = document.getElementById('modal-footer');

            // Set content
            modalTitle.textContent = config.title;
            modalBody.innerHTML = config.content;
            modalFooter.innerHTML = config.footer;

            // Set header class
            modalHeader.className = 'modal-header ' + (config.headerClass || '');

            // Show modal
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        function closeModal() {
            const overlay = document.getElementById('overlay');
            overlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        }

        // Action functions
        function saveProfile() {
            alert('Hồ sơ đã được lưu thành công!');
            closeModal();
        }

        function saveSettings() {
            alert('Cài đặt đã được lưu thành công!');
            closeModal();
        }

        function markAllRead() {
            alert('Đã đánh dấu tất cả thông báo là đã đọc!');
        }

        function confirmDelete() {
            const confirmText = document.getElementById('confirmText');
            if (confirmText && confirmText.value === 'XOA') {
                alert('Đã xóa thành công!');
                closeModal();
            } else {
                alert('Vui lòng nhập "XOA" để xác nhận!');
            }
        }

        function exportData() {
            alert('Đang xuất dữ liệu ra Excel...');
        }

        function refreshData() {
            alert('Đang làm mới dữ liệu...');
        }

        // Event listeners
        document.getElementById('overlay').addEventListener('click', function(e) {
            if (e.target === this) {
                closeModal();
            }
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeModal();
            }
        });