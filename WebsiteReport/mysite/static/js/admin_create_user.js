const sideMenu = document.querySelector('aside');
const menuBtn = document.querySelector('#menu-btn');

const themeToggler = document.querySelector(".theme-toggler");

menuBtn.addEventListener('click', ()=>{
    sideMenu.style.display = 'block';
})


function openTab(evt, tabName) {
            // Ẩn tất cả nội dung tab
            var i, tabcontent, tablinks;
            tabcontent = document.getElementsByClassName("tab-content");
            tablinks = document.getElementsByClassName("tab-button");
            for (i = 0; i < tabcontent.length; i++) {
                tabcontent[i].style.display = "none";
            }
            for (i = 0; i < tablinks.length; i++) {
                tablinks[i].className = tablinks[i].className.replace(" active", "");
            }
            // Hiển thị tab được chọn và thêm lớp active
            document.getElementById(tabName).style.display = "block";
            evt.currentTarget.className += " active";
            // Lưu trạng thái tab vào localStorage
            localStorage.setItem("activeTab", tabName);
        }

        // Khôi phục tab đã chọn khi tải lại trang
        document.addEventListener("DOMContentLoaded", function() {
            var activeTab = localStorage.getItem("activeTab") || "Personal1";
            document.getElementById(activeTab).style.display = "block";
            document.getElementById("personal" + activeTab.slice(-1)).className += " active";
        });



themeToggler.addEventListener('click',()=>{
    document.body.classList.toggle('dark-theme-variables')
})
        // Dữ liệu lưu trữ thông tin
        let data = {
            Personal1: [], 
            Personal2:[],
            Personal3:[],
            contact: [],
            education: [],
            work: []
        };

        // Xử lý chuyển đổi tabs
        // const tabButtons = document.querySelectorAll('.tab-button');
        // const tabContents = document.querySelectorAll('.tab-content');

        // tabButtons.forEach(button => {
        //     button.addEventListener('click', () => {
        //         const tabId = button.getAttribute('data-tab');
                
        //         // Xóa active từ tất cả tabs
        //         tabButtons.forEach(btn => btn.classList.remove('active'));
        //         tabContents.forEach(content => content.classList.remove('active'));
                
        //         // Thêm active cho tab được chọn
        //         button.classList.add('active');
        //         document.getElementById(tabId).classList.add('active');
        //     });
        // });

        // // Xử lý form thông tin cá nhân
        // document.getElementById('personalForm').addEventListener('submit', (e) => {
        //     e.preventDefault();
        //     const formData = new FormData(e.target);
        //     const personalInfo = {};
            
        //     for (let [key, value] of formData.entries()) {
        //         personalInfo[key] = value;
        //     }
            
        //     personalInfo.id = Date.now();
        //     data.personal.push(personalInfo);
        //     //displayPersonalInfo();
        //     e.target.reset();
        //     showNotification('Đã lưu thông tin cá nhân thành công!');
        // });

        // // Xử lý form liên hệ
        // document.getElementById('contactForm').addEventListener('submit', (e) => {
        //     e.preventDefault();
        //     const formData = new FormData(e.target);
        //     const contactInfo = {};
            
        //     for (let [key, value] of formData.entries()) {
        //         contactInfo[key] = value;
        //     }
            
        //     contactInfo.id = Date.now();
        //     data.contact.push(contactInfo);
        //     displayContactInfo();
        //     e.target.reset();
        //     showNotification('Đã lưu thông tin liên hệ thành công!');
        // });

        // // Xử lý form học vấn
        // document.getElementById('educationForm').addEventListener('submit', (e) => {
        //     e.preventDefault();
        //     const formData = new FormData(e.target);
        //     const educationInfo = {};
            
        //     for (let [key, value] of formData.entries()) {
        //         educationInfo[key] = value;
        //     }
            
        //     educationInfo.id = Date.now();
        //     data.education.push(educationInfo);
        //     displayEducationInfo();
        //     e.target.reset();
        //     showNotification('Đã lưu thông tin học vấn thành công!');
        // });

        // // Xử lý form công việc
        // document.getElementById('workForm').addEventListener('submit', (e) => {
        //     e.preventDefault();
        //     const formData = new FormData(e.target);
        //     const workInfo = {};
            
        //     for (let [key, value] of formData.entries()) {
        //         workInfo[key] = value;
        //     }
            
        //     workInfo.id = Date.now();
        //     data.work.push(workInfo);
        //     displayWorkInfo();
        //     e.target.reset();
        //     showNotification('Đã lưu thông tin công việc thành công!');
        // });


        // // Xóa thông tin
        // function deleteItem(category, id) {
        //     if (confirm('Bạn có chắc chắn muốn xóa thông tin này?')) {
        //         data[category] = data[category].filter(item => item.id !== id);
                
        //         // Cập nhật hiển thị
        //         switch(category) {
        //             case 'personal':
        //                 //displayPersonalInfo();
        //                 break;
        //             case 'contact':
        //                 displayContactInfo();
        //                 break;
        //             case 'education':
        //                 displayEducationInfo();
        //                 break;
        //             case 'work':
        //                 displayWorkInfo();
        //                 break;
        //         }
                
        //         showNotification('Đã xóa thông tin thành công!', 'error');
        //     }
        // }

        // // Hiển thị thông báo
        // function showNotification(message, type = 'success') {
        //     const notification = document.createElement('div');
        //     notification.style.cssText = `
        //         position: fixed;
        //         top: 20px;
        //         right: 20px;
        //         background: ${type === 'success' ? 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' : '#ff4757'};
        //         color: white;
        //         padding: 15px 20px;
        //         border-radius: 10px;
        //         box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        //         z-index: 1000;
        //         font-weight: 600;
        //         animation: slideIn 0.3s ease;
        //     `;
            
        //     notification.textContent = message;
        //     document.body.appendChild(notification);
            
        //     // Tự động xóa sau 3 giây
        //     setTimeout(() => {
        //         notification.style.animation = 'slideOut 0.3s ease';
        //         setTimeout(() => {
        //             document.body.removeChild(notification);
        //         }, 300);
        //     }, 3000);
        // }

        // // CSS cho animation
        // const style = document.createElement('style');
        // style.textContent = `
        //     @keyframes slideIn {
        //         from { transform: translateX(100%); opacity: 0; }
        //         to { transform: translateX(0); opacity: 1; }
        //     }
        //     @keyframes slideOut {
        //         from { transform: translateX(0); opacity: 1; }
        //         to { transform: translateX(100%); opacity: 0; }
        //     }
        // `;
        // document.head.appendChild(style);

        // // Khởi tạo hiển thị ban đầu
        // //displayPersonalInfo();
        // displayContactInfo();
        // displayEducationInfo();
        // displayWorkInfo();

//////////////////////////////////////////////////////////////////////////// Sidebar click

const menuLinks = document.querySelectorAll('.nav-link');

menuLinks.forEach(link => {
    // Xử lý sự kiện click
    link.addEventListener('click', function(e) {
        e.preventDefault(); // Ngăn chuyển hướng mặc định nếu cần
        menuLinks.forEach(l => l.classList.remove('active'));
        this.classList.add('active');
        // Chuyển hướng thủ công nếu muốn
        window.location.href = this.href;
    });

    // Kiểm tra và thêm class active khi trang tải
    const linkPath = link.getAttribute('href');
    const currentPath = window.location.pathname;
    if (linkPath === currentPath || linkPath === currentPath.slice(1)) {
        menuLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
    }
    
});
