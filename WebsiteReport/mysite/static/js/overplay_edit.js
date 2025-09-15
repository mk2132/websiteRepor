/////////////////////////////// OVER PLAY ####################################################
        const addDataBtn = document.getElementById('addDataBtn');
        
        const closeBtn_overplay = document.getElementById('closeBtn_overplay');
        const cancelBtn = document.getElementById('cancelBtn');
        const dataForm = document.getElementById('dataForm');

        const edditBtn_pd = document.getElementById('edditBtn_pd');
        const overlay_pd = document.getElementById('overlay_pd');
        const overlay = document.getElementById(type + '_overlay');
// ///////////////////   TEST        
        function openOverlay(type){
            
            if(overlay){
                overlay.classList.add('show');
                document.body.style.overflow = 'hidden';
            }
        }



        // Hiển thị form overlay
        addDataBtn.addEventListener('click', function(e) {
            e.preventDefault();
            overlay.classList.add('show');
            document.body.style.overflow = 'hidden'; // Ngăn scroll trang chính
        });

        // Ẩn form overlay
        function hideOverlay() {
            overlay.classList.remove('show');
            document.body.style.overflow = 'auto'; // Cho phép scroll trang chính
            dataForm.reset(); // Reset form
        }

        cancelBtn.addEventListener('click', hideOverlay);
        closeBtn_overplay.addEventListener('click', hideOverlay);

        // Ẩn overlay khi click vào vùng ngoài form
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) {
                hideOverlay();
            }
        });

        // Xử lý submit form
        dataForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Lấy dữ liệu từ form
            const formData = new FormData(dataForm);
            const data = {};
            for (let [key, value] of formData.entries()) {
                data[key] = value;
            }
            
            // Hiển thị thông báo thành công
            alert('✅ Dữ liệu đã được thêm thành công!\n\n' + 
                'Tên: ' + data.name + '\n' +
                'Email: ' + data.email + '\n' +
                'Danh mục: ' + data.category);
            
            hideOverlay();
        });

        // Xử lý phím Escape để đóng overlay
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && overlay.classList.contains('show')) {
                hideOverlay();
            }
        });