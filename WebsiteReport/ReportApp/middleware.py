# middleware.py
from django.shortcuts import redirect
from django.urls import resolve, Resolver404

class AuthMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Danh sách URL names không cần login
        public_url_names = ['login']
        
        # Danh sách paths không cần login
        public_paths = ['/login/']
        
        try:
            # Lấy tên URL hiện tại
            current_url = resolve(request.path_info)
            current_url_name = current_url.url_name
            
            # Kiểm tra path
            is_public_path = any(request.path.startswith(path) for path in public_paths)
            
            # Kiểm tra URL name
            is_public_url = current_url_name in public_url_names
            
            # Nếu không phải public và chưa login
            if not (is_public_path or is_public_url) and not request.session.get('is_logged_in'):
                response = redirect('login')
                response['Cache-Control'] = 'no-cache, no-store, must-revalidate'
                response['Pragma'] = 'no-cache'
                response['Expires'] = '0'
                return response
            response = self.get_response(request)
        
        # Thêm headers cho tất cả response của trang cần bảo vệ
            if not is_public_path:
                response['Cache-Control'] = 'no-cache, no-store, must-revalidate'
                response['Pragma'] = 'no-cache'
                response['Expires'] = '0'
        
            return response
                
        except Resolver404:
            # Nếu URL không tồn tại, bỏ qua
            pass
        
        response = self.get_response(request)
        return response