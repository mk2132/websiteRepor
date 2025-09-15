// Biến toàn cục
        let isDrawing = false;
        let currentColor = '#000';
        let canvas, ctx;

        // Khởi tạo canvas khi trang được tải
        window.addEventListener('load', function() {
            canvas = document.getElementById('signatureCanvas');
            ctx = canvas.getContext('2d');
            
            // Thiết lập canvas
            ctx.strokeStyle = currentColor;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // Sự kiện chuột
            canvas.addEventListener('mousedown', startDrawing);
            canvas.addEventListener('mousemove', draw);
            canvas.addEventListener('mouseup', stopDrawing);
            canvas.addEventListener('mouseout', stopDrawing);

            // Sự kiện cảm ứng cho di động
            canvas.addEventListener('touchstart', handleTouch);
            canvas.addEventListener('touchmove', handleTouch);
            canvas.addEventListener('touchend', stopDrawing);

            // Cập nhật avatar với tên người dùng
            updateAvatar();
        });

        // Hàm vẽ chữ ký
        function startDrawing(e) {
            isDrawing = true;
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            ctx.beginPath();
            ctx.moveTo(x, y);
        }

        function draw(e) {
            if (!isDrawing) return;
            
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            ctx.lineTo(x, y);
            ctx.stroke();
        }

        function stopDrawing() {
            isDrawing = false;
            ctx.beginPath();
        }

        // Xử lý sự kiện cảm ứng
        function handleTouch(e) {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent(e.type === 'touchstart' ? 'mousedown' : 
                                            e.type === 'touchmove' ? 'mousemove' : 'mouseup', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            canvas.dispatchEvent(mouseEvent);
        }

        // Thay đổi màu bút
        function changeColor(color) {
            currentColor = color;
            ctx.strokeStyle = color;
            
            // Cập nhật UI
            document.querySelectorAll('.color-option').forEach(option => {
                option.classList.remove('active');
            });
            event.target.classList.add('active');
        }

        // Xóa chữ ký
        function clearSignature() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            document.getElementById('signatureDisplay').innerHTML = '';
        }

        // Lưu chữ ký
        function saveSignature() {
            const dataURL = canvas.toDataURL();
            const signatureDisplay = document.getElementById('signatureDisplay');
            
            signatureDisplay.innerHTML = `
                <div style="margin-top: 20px;">
                    <h3 style="color: #333; margin-bottom: 10px;">Chữ ký đã lưu:</h3>
                    <img src="${dataURL}" alt="Chữ ký" class="signature-image" style="max-width: 300px; border: 1px solid #ddd; border-radius: 5px;">
                    <p style="color: #666; margin-top: 10px; font-size: 0.9em;">Lưu vào: ${new Date().toLocaleString('vi-VN')}</p>
                </div>
            `;
            
            // Hiệu ứng thông báo
            showNotification('Chữ ký đã được lưu thành công!', 'success');
        }

        // Chuyển đổi chế độ chỉnh sửa
        function toggleEdit() {
            const form = document.getElementById('editForm');
            const isVisible = form.style.display === 'block';
            
            if (isVisible) {
                form.style.display = 'none';
            } else {
                form.style.display = 'block';
                // Điền thông tin hiện tại vào form
                document.getElementById('editName').value = document.getElementById('fullName').textContent;
                document.getElementById('editEmail').value = document.getElementById('email').textContent;
                document.getElementById('editPhone').value = document.getElementById('phone').textContent;
                document.getElementById('editPosition').value = document.getElementById('position').textContent;
                document.getElementById('editDepartment').value = document.getElementById('department').textContent;
                
                // Chuyển đổi định dạng ngày
                const dateStr = document.getElementById('joinDate').textContent;
                const dateParts = dateStr.split('/');
                if (dateParts.length === 3) {
                    const formattedDate = `${dateParts[2]}-${dateParts[1].padStart(2, '0')}-${dateParts[0].padStart(2, '0')}`;
                    document.getElementById('editJoinDate').value = formattedDate;
                }
            }
        }

        // Lưu thông tin đã chỉnh sửa
        function saveInfo() {
            const name = document.getElementById('editName').value;
            const email = document.getElementById('editEmail').value;
            const phone = document.getElementById('editPhone').value;
            const position = document.getElementById('editPosition').value;
            const department = document.getElementById('editDepartment').value;
            const joinDate = document.getElementById('editJoinDate').value;

            // Cập nhật hiển thị
            document.getElementById('fullName').textContent = name;
            document.getElementById('email').textContent = email;
            document.getElementById('phone').textContent = phone;
            document.getElementById('position').textContent = position;
            document.getElementById('department').textContent = department;
            
            // Chuyển đổi định dạng ngày
            if (joinDate) {
                const date = new Date(joinDate);
                const formattedDate = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
                document.getElementById('joinDate').textContent = formattedDate;
            }

            // Cập nhật avatar
            updateAvatar();

            // Ẩn form
            document.getElementById('editForm').style.display = 'none';
            
            // Hiệu ứng thông báo
            showNotification('Thông tin đã được cập nhật!', 'success');
        }

        // Hủy chỉnh sửa
        function cancelEdit() {
            document.getElementById('editForm').style.display = 'none';
        }

        // Cập nhật avatar với chữ cái đầu của tên
        function updateAvatar() {
            const fullName = document.getElementById('fullName').textContent;
            const initials = fullName.split(' ').map(name => name.charAt(0)).join('').toUpperCase();
            document.getElementById('avatar').textContent = initials.substring(0, 2);
        }

        // Hiển thị thông báo
        function showNotification(message, type) {
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 25px;
                background: ${type === 'success' ? '#4ecdc4' : '#ff6b6b'};
                color: white;
                border-radius: 10px;
                box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
                z-index: 1000;
                font-weight: bold;
                transform: translateX(100%);
                transition: transform 0.3s ease;
            `;
            notification.textContent = message;
            
            document.body.appendChild(notification);
            
            // Hiệu ứng trượt vào
            setTimeout(() => {
                notification.style.transform = 'translateX(0)';
            }, 100);
            
            // Tự động ẩn sau 3 giây
            setTimeout(() => {
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }, 3000);
        }

        // Điều chỉnh kích thước canvas cho responsive
        function resizeCanvas() {
            const container = canvas.parentElement;
            const containerWidth = container.offsetWidth - 60; // trừ padding
            
            if (window.innerWidth <= 600) {
                canvas.width = Math.min(containerWidth, 400);
                canvas.height = 200;
            } else {
                canvas.width = Math.min(containerWidth, 600);
                canvas.height = 300;
            }
            
            // Thiết lập lại style sau khi thay đổi kích thước
            ctx.strokeStyle = currentColor;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
        }

        // Lắng nghe sự kiện thay đổi kích thước
        window.addEventListener('resize', resizeCanvas);
        
        // Gọi một lần khi tải trang
        window.addEventListener('load', resizeCanvas);

        const signatureDisplay = document.getElementById('signatureDisplay');
            if (userData.signature) {
                signatureDisplay.innerHTML = `<img src="${userData.signature}" alt="Chữ ký" class="signature-img">`;
            } else {
                signatureDisplay.innerHTML = `
                    <div class="signature-placeholder">
                        <svg viewBox="0 0 24 24">
                            <path d="M14.06 9.02l.92.92L5.92 19H5v-.92l9.06-9.06M17.66 3c-.25 0-.51.1-.7.29l-1.83 1.83 3.75 3.75 1.83-1.83c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.2-.2-.45-.29-.71-.29zm-3.6 3.19L3 17.25V21h3.75L17.81 9.94l-3.75-3.75z"/>
                        </svg>
                        <div>Nhấp để tải lên chữ ký</div>
                    </div>
                `;
            }
