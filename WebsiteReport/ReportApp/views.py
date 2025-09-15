import json
from venv import logger
from django.shortcuts import render, redirect, get_object_or_404
from .models import UserLogin, phong_doi, Roles, permissions, permission_group,role_group_permission,user_roles,nhom_chucnang,dm_chucnang, phieu_phan_quyen
from django.contrib import messages
from django.http import HttpResponseRedirect, HttpResponse
from django.http import JsonResponse,FileResponse
from django.urls import reverse
import logging
from django.core.serializers import serialize
from django.db import IntegrityError
from django.core.exceptions import ValidationError
from django.core.files.storage import FileSystemStorage
from . import create_pq
from django.conf import settings
from datetime import datetime
from docx import Document
import os
from django.core.files.base import ContentFile
import fitz  # PyMuPDF
from io import BytesIO
# Create your views here.

def login(request):
    
    if request.method == "POST":
        username = request.POST.get('username')
        password = request.POST.get('password')
        try:
            user = UserLogin.objects.get(username=username)
            if  user.password_hash == password :
                if user.is_active == True:
                    request.session['username'] = username
                    request.session['is_logged_in'] = True
                    request.session.set_expiry(1800)
                    request.session.modified = True  # Đảm bảo session được lưu
                    return redirect('home')
                    #return render(request,'expenses/home.html', {"username": username})
                else:
                    messages.error(request, 'Tài khoản bạn không có quyền truy cập hệ thống.')
                    return redirect('home')
            else:
                messages.error(request, 'Mật khẩu không đúng.')
                return render(request, 'login.html')
        except UserLogin.DoesNotExist:
            messages.error(request, 'Tên đăng nhập không tồn tại.')
            return render(request, 'login.html')
    else:
        return render(request, 'login.html')
        


def logout(request):
    request.session.flush()
    response = HttpResponseRedirect(reverse('login'))
    
    # Headers mạnh hơn
    response['Cache-Control'] = 'no-cache, no-store, must-revalidate, private, max-age=0'
    response['Pragma'] = 'no-cache'
    response['Expires'] = 'Thu, 01 Jan 1970 00:00:00 GMT'
    response['Clear-Site-Data'] = '"cache", "cookies", "storage", "executionContexts"'
    response['X-Frame-Options'] = 'DENY'
    
    return response

def admin_view(request):
    if not request.session.get('username'):
        messages.error(request, 'Vui lòng nhập tên đăng nhập và mật khẩu')
        return redirect('login')

def home_view(request):
    username = request.session.get('username')
    return render(request, 'expenses/home.html', {'username': username})

def is_phone_number(phone):
    if not phone:  # Kiểm tra chuỗi rỗng
        return False
    # Loại bỏ dấu cách, dấu gạch ngang, dấu cộng
    cleaned_phone = ''.join(c for c in phone if c.isdigit())
    # Kiểm tra xem chuỗi sau khi làm sạch có phải toàn số và đủ độ dài
    return cleaned_phone.isdigit() and 8 <= len(cleaned_phone) <= 10

def create_role_pd_view(request):
    show_overlay = False
    #lấy DS phòng đội
    list_phong_doi = phong_doi.objects.all()[:5]


    #lấy DS nhóm quyền
    list_role = Roles.objects.all()[:5]

    #lấy DS quyền 
    
    edit_pd = None
    show_overlay = False
    edit_user = None


    username = request.session.get('username')
    #Hiển thị thông tin update dữ liệu phòng đội

    ###########################  XỬ LÝ DỮ LIỆU PHONG ĐỘI #########################

    #UPDATE
    overlay_edit_pd = request.GET.get('edit_pd')
    if overlay_edit_pd:
        phong_doi_id = request.GET.get('edit_pd')
        try:
            edit_pd = get_object_or_404(phong_doi,phong_doi_id = phong_doi_id)
            show_overlay = True
            if request.POST.get('action') == 'edit_pd':
                edit_pd = get_object_or_404(phong_doi, phong_doi_id = phong_doi_id)
                phong_doi_id = request.POST.get('phong_doi_id')
                # Validate and update manually
                ma_phong_doi = request.POST.get('ma_phong_doi', '').strip()
                ten_phong_doi = request.POST.get('ten_phong_doi', '')
                errors = {}
                if errors:
                    show_overlay = True
                else:
                # Update phong doi
                    edit_pd.ma_phong_doi = ma_phong_doi
                    edit_pd.ten_phong_doi = ten_phong_doi
                    edit_pd.save()
                    messages.success(request,'Cập nhật dữ liệu thành công')
                    return redirect('create_pd_role')
        except:
            messages.error(request, 'Không tìm thấy thông tin')

    # DELETE
    if request.method == 'POST' and request.POST.get('action') == 'delete_pd':

        select_phong_doi_id = request.POST.get('select_phong_doi_id')
        if select_phong_doi_id:
                # item_selects = [int(item_select) for item_select in select_phong_doi_id]
            phong_doi.objects.filter(phong_doi_id = select_phong_doi_id).delete()
            messages.success(request, 'Xóa thành công ')
            return redirect('create_pd_role')
        else:
            messages.success(request,'Vui lòng chọn dữ liệu để xóa')
            return redirect('create_pd_role')
    
    #CREATE 
    if request.method == 'POST':
        if request.POST.get('send') == 'add_pd':
            # Thực hiện update thông tin phòng 
            
            # Create dữ liệu phòng dội
            ma_phong_doi = request.POST['ma_phong_doi']
            ten_phong_doi = request.POST['ten_phong_doi']   
            if phong_doi.objects.filter(ma_phong_doi=ma_phong_doi, ten_phong_doi =ten_phong_doi).exists():
                return JsonResponse({'status':'error', 'message':'Thong tin da ton tai'})
            else:
                phong_doi.objects.create(ma_phong_doi=ma_phong_doi, ten_phong_doi =ten_phong_doi)
                return JsonResponse({'status':'scucess', 'message':'Dữ liệu được thêm thành công'})

    ############################## END XỬ LÝ DỮ LIỆU PHÒNG ĐỘI #################################


    #################### XỬ LÝ DỮ LIỆU TAI KHOAN NGUOI DUNG ########################
    # CREATE USER
    if request.method == 'POST' and request.POST.get('action') == 'add_user':
        username = request.POST['username']
        password_hash = request.POST['password_hash']
        email = request.POST['email']
        full_name = request.POST['full_name']
        phone = request.POST['phone']
        ma_chuc_vu = request.POST['ma_chuc_vu']
        create_by =request.session.get('username')
        phong_doi_id = request.POST['phong_doi_id']
        
        image = request.FILES['image']
        phong_doi_instance = phong_doi.objects.get(phong_doi_id = phong_doi_id)

        if UserLogin.objects.filter(username=username).exists():
            messages.error(request, 'Tên đăng nhập tồn tại ')
            # return JsonResponse({'status':'error', 'message':'Tên đăng nhập tồn tại'})
        elif UserLogin.objects.filter(email=email).exists():
            return JsonResponse({'status':'error', 'message':'Email đã tồn tại'})
        elif is_phone_number(phone) == False:
            return JsonResponse({'status':'error', 'message':'Số điện thoại không hợp lệ'})
        elif phong_doi_id == None:
            return JsonResponse({'status':'error', 'message':'Vui lòng chọn phòng đội'})
        else:
            UserLogin.objects.create(username=username, password_hash=password_hash, email=email,
            full_name=full_name, phone=phone, create_by=create_by, phong_doi_id_id =phong_doi_instance.phong_doi_id, ma_chuc_vu = ma_chuc_vu, image = image)
            # return JsonResponse({'status':'success', 'message':'Thông tin người dùng được thêm thành công'})
            messages.success(request, 'Thông tin người dùng được thêm thành công ')
    #lấy DS người dùng 
    list_user = UserLogin.objects.select_related('phong_doi_id').all()[:5]
    

    #DELETE USER
    if request.method == 'POST' and request.POST.get('action') == 'delete_user':
        select_user = request.POST.get('select_user')
        if select_user:
            UserLogin.objects.filter(user_id = select_user).delete()[0]
            messages.success(request, 'Xóa thành công ')
            return redirect('create_pd_role')
        else:
            messages.success(request, 'Vui lòng chọn dữ liệu để xóa ')
            return redirect('create_pd_role')
    
    if request.method == 'POST' and request.POST.get('action') == 'khoa_tk':
        select_user = request.POST.get('khoa_user')
        if select_user:
            edit_pd = get_object_or_404(UserLogin, user_id = select_user)
            
            if edit_pd.is_active == True:
                edit_pd.is_active = False
                edit_pd.save()
                messages.success(request, 'Khóa tài khoản')
                return redirect('create_pd_role')
            else:
                edit_pd.is_active = True
                edit_pd.save()
                messages.success(request, 'Mở tài khoản')
                return redirect('create_pd_role')
    
    phong_doi_list = None
    #EDIT USER
    overlay_edit_user = request.GET.get('edit_user') 
    if overlay_edit_user:
        user_id = overlay_edit_user
        edit_user = get_object_or_404(UserLogin, user_id = user_id)
        phong_doi_list = phong_doi.objects.filter(phong_doi_id = edit_user.phong_doi_id_id)

        try:
            show_overlay = True
            if request.POST.get('action') == 'edit_user':
                edit_user = get_object_or_404(UserLogin, user_id = user_id)
                user_id = request.POST.get('user_id')
                # Validate and update manually
                username = request.POST.get('username', '').strip()
                password_hash = request.POST.get('password_hash', '').strip()
                full_name = request.POST.get('full_name', '').strip()
                email = request.POST.get('email','').strip()
                phone = request.POST.get('phone','').strip()
                phong_doi_id = request.POST.get('phong_doi_id','').strip()
                ma_chuc_vu = request.POST.get('ma_chuc_vu', '').strip()
                
                errors = {}
                if errors:
                    show_overlay = True
                else:
                # Update phong doi
                    edit_user.username = username
                    edit_user.password_hash = password_hash
                    edit_user.full_name = full_name
                    edit_user.email = email
                    edit_user.phone = phone
                    edit_user.phong_doi_id_id = phong_doi_id
                    edit_user.ma_chuc_vu = ma_chuc_vu
                    edit_user.save()
                    messages.success(request,'Cập nhật dữ liệu thành công')
                    return redirect('create_pd_role')
        except:
            messages.error(request, 'Không tìm thấy thông tin')
            return redirect('create_pd_role')
#################### END XỬ LÝ DỮ LIỆU TAI KHOAN NGUOI DUNG ########################

#################### XỬ LÝ DỮ LIỆU QUYEN ########################
    context = {
        'overlay_edit_pd': overlay_edit_pd,
        'overlay_edit_user':overlay_edit_user,
        'list_phong_doi': list_phong_doi,
        'list_user': list_user,
        'list_role': list_role,
        'username': username,
        'value': request.POST,
        'valueImg':request.FILES,
        'show_overlay': show_overlay,
        'edit_pd': edit_pd, 
        'edit_user': edit_user,
        'phong_doi_list':phong_doi_list
    }
    return render(request, 'expenses/create_user_role_pd.html',context)

def role_permission(request):
    edit_role = None
    username = request.session.get('username')
    list_role = Roles.objects.select_related('user_id').all()
    list_permission = permissions.objects.select_related('permission_group_id').all()
    list_permission_group = permission_group.objects.all()[:5]
    if request.method == 'POST':
        if request.POST.get('send') == 'create_user':
            # Thực hiện update thông tin phòng 
            
            # Create dữ liệu phòng dội
            name_role = request.POST['name_role']
            display_name_role = request.POST['display_name_role']
            create_by_user = get_object_or_404(UserLogin, username = username)
            
            if Roles.objects.filter(name_role=name_role).exists():
                return JsonResponse({'status':'error', 'message':'Thong tin da ton tai'})
            else:
                Roles.objects.create(name_role=name_role, display_name_role = display_name_role, user_id_id = create_by_user.user_id)
                return JsonResponse({'status':'success', 'message':'Dữ liệu được thêm thành công'})
    #DELETE PHÂN QUYỀN USER
    if request.method == 'POST' and request.POST.get('action') == 'delete_role':
        select_role = request.POST.get('role_id')
        if select_role:
            Roles.objects.filter(id = select_role).delete()[0]
            messages.success(request, 'Xóa thành công ')
            return redirect('role_permission')
        else:
            messages.success(request, 'Vui lòng chọn dữ liệu để xóa ')
            return redirect('role_permission')
    
    show_overlay = False
    #EDIT USER
    overlay_edit_role = request.GET.get('edit_role') 
    if overlay_edit_role:
        id = overlay_edit_role
        edit_role = get_object_or_404(Roles, id = id)
        try:
            show_overlay = True
            if request.POST.get('action') == 'edit_role':
                id = request.POST.get('id')
                # Validate and update manually
                name_role = request.POST.get('name_role', '').strip()
                display_name_role = request.POST.get('display_name_role', '').strip()
                errors = {}
                if errors:
                    show_overlay = True
                else:
                # Update phong doi
                    edit_role.name_role = name_role
                    edit_role.display_name_role = display_name_role
                    edit_role.save()
                    messages.success(request,'Cập nhật dữ liệu thành công')
                    return redirect('role_permission')
        except:
            messages.error(request, 'Thông tin đã tồn tại')
    
        ####################################### TẠO CHI TIẾT NHÓM QUYỀN #######################################
    if request.method == 'POST':
        if request.POST.get('send') == 'create_permission':
            # Thực hiện update thông tin phòng 
            
            # Create dữ liệu phòng dội
            name_permission = request.POST['name_permission']
            display_name_permission = request.POST['display_name_permission']
            permission_group_id = request.POST['permission_group_id']
            name = name_permission.split(".")
            resource = name[0]
            action = name[1]
            create_by_user = get_object_or_404(UserLogin, username = username)
                
            if permissions.objects.filter(name_permission=name_permission).exists():
                return JsonResponse({'status':'error', 'message':'Thong tin da ton tai'})
            else:
                permissions.objects.create(name_permission=name_permission, display_name_permission = display_name_permission, resource = resource, action = action ,user_id_id = create_by_user.user_id, permission_group_id_id = permission_group_id)
                return JsonResponse({'status':'success', 'message':'Dữ liệu được thêm thành công'})
    #DELETE PHÂN QUYỀN USER
    if request.method == 'POST' and request.POST.get('action') == 'delete_permission':
        select_role = request.POST.get('permission_id')
        if select_role:
            permissions.objects.filter(id = select_role).delete()[0]
            messages.success(request, 'Xóa thành công ')
            return redirect('role_permission')
        else:
            messages.success(request, 'Vui lòng chọn dữ liệu để xóa ')
            return redirect('role_permission')
    #EDIT 
    overlay_edit_permission = request.GET.get('edit_permission') 
    list_permission_group_select = None
    edit_permission = None
    if overlay_edit_permission:
        id = overlay_edit_permission
        # edit_permission_group = get_object_or_404(permission_group, id = id)
        # list_permission = permissions.objects.filter(permission_group_id = edit_permission_group.permission_group_id_id)
        edit_permission = get_object_or_404(permissions, id = id)
        list_permission_group_select = permission_group.objects.filter(permission_group_id = edit_permission.permission_group_id_id)
        try:
            show_overlay = True
            if request.POST.get('action') == 'edit_permission':
                id = request.POST.get('id')
                # Validate and update manually
                name_permission = request.POST.get('name_permission', '').strip()
                display_name_permission = request.POST.get('display_name_permission', '').strip()
                resource = name_permission.split(".")[0]
                action = name_permission.split(".")[1]
                permission_group_id = request.POST.get('permission_group_id').strip()
                errors = {}
                if errors:
                    show_overlay = True
                else:
                # Update phong doi
                    edit_permission.name_permission = name_permission
                    edit_permission.display_name_permission = display_name_permission
                    edit_permission.resource = resource
                    edit_permission.action = resource
                    edit_permission.permission_group_id_id =permission_group_id
                    edit_permission.save()
                    messages.success(request,'Cập nhật dữ liệu thành công')
                    return redirect('role_permission')
        except:
                messages.error(request, 'Thông tin đã tồn tại')
    
    ################################# NHÓM QUYỀN ###################################
    if request.method == 'POST':
        if request.POST.get('send') == 'add_permission_group':
            # Thực hiện update thông tin phòng 
            
            # Create dữ liệu phòng dội
            permission_group_name = request.POST['permission_group_name']
            permission_group_display_name = request.POST['permission_group_display_name']
                
            if permission_group.objects.filter(permission_group_name=permission_group_name).exists():
                return JsonResponse({'status':'error', 'message':'Thong tin da ton tai'})
            else:
                permission_group.objects.create(permission_group_name=permission_group_name, permission_group_display_name = permission_group_display_name)
                return JsonResponse({'status':'success', 'message':'Dữ liệu được thêm thành công'})
    #DELETE PERMISSION GROUP
    if request.method == 'POST' and request.POST.get('action') == 'delete_permission_group':
        select_permission_group = request.POST.get('permission_group_id')
        if select_permission_group:
            permission_group.objects.filter( permission_group_id= select_permission_group).delete()[0]
            messages.success(request, 'Xóa thành công ')
            return redirect('role_permission')
        else:
            messages.success(request, 'Vui lòng chọn dữ liệu để xóa ')
            return redirect('role_permission')

    #EDIT PERMISSION GROUP
    overlay_edit_permission_group = request.GET.get('edit_permission_group') 
    edit_permission_group = None
    if overlay_edit_permission_group:
        id = overlay_edit_permission_group
        edit_permission_group = get_object_or_404(permission_group, permission_group_id = id)
        try:
            show_overlay = True
            if request.POST.get('action') == 'edit_permission_group':
                id = request.POST.get('id')
                # Validate and update manually
                permission_group_name = request.POST.get('permission_group_name', '').strip()
                permission_group_display_name = request.POST.get('permission_group_display_name', '').strip()
            
                errors = {}
                if errors:
                    show_overlay = True
                else:
                # Update phong doi
                    edit_permission_group.permission_group_name = permission_group_name
                    edit_permission_group.permission_group_display_name = permission_group_display_name
                    edit_permission_group.save()
                    messages.success(request,'Cập nhật dữ liệu thành công')
                    return redirect('role_permission')
        except:
                messages.error(request, 'Thông tin đã tồn tại')
    create_by_user = None
    context = {
        'username': username,
        'list_role':list_role,
        'show_overlay': show_overlay,
        'overlay_edit_role':overlay_edit_role,
        'edit_role': edit_role,
        'list_permission':list_permission,
        'overlay_edit_permission':overlay_edit_permission,
        'edit_permission':edit_permission,
        'overlay_edit_permission_group':overlay_edit_permission_group,
        'edit_permission_group':edit_permission_group,
        'list_permission_group':list_permission_group,
        'create_by_user':create_by_user,
        'list_permission_group_select':list_permission_group_select
        

    }
    return render(request, 'expenses/role_permission.html',context)

def phan_quyen_permission(request):
    phan_quyen_role = request.GET.get('role')
    role = get_object_or_404(Roles, id = phan_quyen_role)
    username = request.session.get('username')
    
    #HIỂN THỊ DỮ LIỆU DƯỚI DẠNG CÂY
    groups = permission_group.objects.all()
    
    list_permission = None
    group_pers = None
    pers = None

    groups = permission_group.objects.all().prefetch_related('permissions')
    group_data = []
    for group in groups:
        permission = list(group.permissions.all())  # Ensure all permissions are 
        # print(permission)
        g = list(group.permission_group.filter(role_id_id = phan_quyen_role))
        # print(g)
        permission_id = []
        for i in permission:
            for a in g:
                if a.permission_id == i:
                    permission_id.append(a.permission_id_id)            
        p_g = list(group.permission_group.filter(role_id_id = phan_quyen_role))

        per_group_id = []
        for p_g_id in p_g:
            per_group_id.append(p_g_id.permission_group_id_id)
        
        logger.info(f"Group {group.permission_group_display_name} (ID: {group.permission_group_id}) - Permissions: {permissions}")
        group_data.append({
            'group_id': group.permission_group_id,
            'group_name': group.permission_group_display_name,
            'permission': permission,
            'role_group': permission_id,
            'per_group_id': per_group_id
        })
    test_role = None
    role_group = None
    if request.method == 'POST' and request.POST.get('action') == 'create_role_per':
        role_id = request.GET.get('role')
        select_group_per = request.POST.getlist('permission_group_id')
        is_active = True
        for per_group_id in select_group_per:
            selected_permissions = request.POST.getlist(f'permission_id_{per_group_id}')
            for per_id in selected_permissions:
                per = permissions.objects.get(id=per_id)
                role_group_permission.objects.create(role_id_id = role_id, permission_group_id_id=per_group_id, permission_id_id = per_id, is_active=is_active)
        messages.success(request,'Tạo dữ liệu thành công')
        return redirect('role_permission')

    if phan_quyen_role:
        test_role = role_group_permission.objects.filter(role_id_id = phan_quyen_role).exists()
        role_group = role_group_permission.objects.filter(role_id_id = phan_quyen_role)
            
    context = {
        'username':username,
        'list_permission':list_permission,
        'role':role,
        'groups':groups,
        'pers': pers,
        'group_pers':group_pers,
        'group_data':group_data,
        'test_role':test_role,
        'role_group':role_group,
        
    }
    return render(request, 'expenses/phan_quyen_permission.html', context)

def phan_quyen_user(request):
    data=None
    users = UserLogin.objects.all()
    username = request.session.get('username')
    phan_quyen_role = request.GET.get('role')
    role = get_object_or_404(Roles, id = phan_quyen_role)
    role_user = user_roles.objects.select_related('user_id', 'role_id').filter(role_id_id = phan_quyen_role)
    if request.method == "POST" and request.POST.get('add') == 'add_r_u':
        return render(request, 'expenses/add_user_role.html')
    data =[
    {
            'id': user.user_id,
            'username': user.username,
            'email': user.email,
            'created_at': user.created_at.strftime('%d-%m-%Y') if user.created_at else None ,
            'is_active': 'Hoạt động' if user.is_active else 'Không hoạt động'
    } for user in users]
    context = {
        'role':role,
        'username':username, 
        'role_user':role_user,
        'data':json.dumps(data, ensure_ascii=False),
        'phan_quyen_role':phan_quyen_role
    }
    return render(request, 'expenses/phan_quyen_user.html', context)

def add_user_role(request):

    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            role_id = data.get('role_id')
            user_id = data.get('user_id')
            
            if user_roles.objects.filter(user_id_id = user_id).exists():
                return JsonResponse({
                    'status': 'error',
                    'message': 'User with this email already exists'
                }, status=400)
            userlogin = UserLogin.objects.only('user_id').get(user_id=user_id)
            user_roles.objects.create(
            role_id_id = role_id,
            user_id_id = user_id,
            user_id = userlogin
            )
            return JsonResponse({
            'status': 'success',
            'message': 'User created successfully'
            })

        except IntegrityError as e:
            return JsonResponse({
                'status': 'error',
                'message': 'Database integrity error - email might already exist'
            }, status=400)
        except ValidationError as e:
            return JsonResponse({
                'status': 'error',
                'message': f'Validation error: {str(e)}'
            }, status=400)
        except Exception as e:
            return JsonResponse({
                'status': 'error',
                'message': f'An error occurred: {str(e)}'
            }, status=500)
        
    return render(request, 'expenses/add_user_role.html')

def create_nhom_ds_cn(request):
    username = request.session.get('username')
    user_login = UserLogin.objects.filter(username = username)
    list_nhom_cn = nhom_chucnang.objects.all()[:5]
    # ADD NHOM CHUC NANG
    if request.method == "POST" and request.POST.get('action') == 'add_nhom_cn_phieu_pq':
        # name_chuc_nang = request.POST['name_chuc_nang']
        ten_ung_dung = request.POST['ten_ung_dung']
        vi_tri_cv = request.POST['vi_tri_cv']

        if nhom_chucnang.objects.create( vi_tri_cv=vi_tri_cv, ten_ung_dung=ten_ung_dung):
            return JsonResponse({'status': 'success','message':'Dữ liệu được tạo thành công'})
    
    # DELETE NHOM CHUC NANG
    if request.method == "POST" and request.POST.get('action') == 'delete_nhom_cn':
        select_nhom_cn = request.POST.get('id')

        if select_nhom_cn:
            nhom_chucnang.objects.filter(id = select_nhom_cn).delete()[0]
            messages.success(request,'Xóa thành công')
            return redirect('create_nhom_ds_cn')
        else:
            messages.error(request,'Vui lòng chọn dữ liệu muốn xóa')
            return redirect('create_nhom_ds_cn')
    
    # EDIT NHOM CHUC NANG
    overlay_edit_nhom_cn = request.GET.get('edit_nhom_cn')
    edit_nhom_cn = None
    show_overlay=True
    if overlay_edit_nhom_cn:
        id = overlay_edit_nhom_cn
        edit_nhom_cn = get_object_or_404(nhom_chucnang, id = id)
        try:
            show_overlay = True
            if request.POST.get('action') == 'edit_nhom_cn':
                id = request.POST.get('id')
                # name_chuc_nang = request.POST.get('name_chuc_nang',).strip()
                ten_ung_dung = request.POST.get('ten_ung_dung').strip()
                vi_tri_cv = request.POST.get('vi_tri_cv').strip()
                errors = {}
                if errors:
                    show_overlay =True
                else:
                    # edit_nhom_cn.name_chuc_nang = name_chuc_nang
                    edit_nhom_cn.ten_ung_dung = ten_ung_dung
                    edit_nhom_cn.vi_tri_cv = vi_tri_cv
                    edit_nhom_cn.save()
                    messages.success(request,'Cập nhật dữ liệu thành công')
                    return redirect('create_nhom_ds_cn')
        except:
            messages.success(request,'Thông tin đã tồn tại')

    # ADD CHUC NANG
    list_chuc_nang = dm_chucnang.objects.select_related('id_chuc_nang')[:5]
    if request.method == 'POST' and request.POST.get('send') == 'add_chucnang':
        name_dm_cn = request.POST['name_dm_cn']
        id_chuc_nang = request.POST['id_chuc_nang']

        if dm_chucnang.objects.filter(name_dm_cn = name_dm_cn):
            return JsonResponse({'status': 'error','message':'Thông tin đã tồn tại'})
        else:
            dm_chucnang.objects.create(name_dm_cn = name_dm_cn, id_chuc_nang_id = id_chuc_nang)
            return JsonResponse({'status': 'success','message':'Dữ liệu được tạo thành công'})
        
    # DELETE CHUC NANG
    if request.method == 'POST' and request.POST.get('action') == 'delete_chuc_nang':
        select_chuc_nang_id = request.POST.get('id_dm_cn')
        if select_chuc_nang_id:
            dm_chucnang.objects.filter(id_dm_cn = select_chuc_nang_id).delete()[0]
            messages.success(request,'Xóa thành công')
            return redirect('create_nhom_ds_cn')
        else:
            messages.error(request,'Vui lòng chọn dữ liệu muốn xóa')
            return redirect('create_nhom_ds_cn')
    
    # EDIT CHUC NANG
    overlay_edit_chuc_nang = request.GET.get('edit_chuc_nang')
    edit_chuc_nang = None
    list_chuc_nang_select = None
    if overlay_edit_chuc_nang:
        id_dm_cn = overlay_edit_chuc_nang
        edit_chuc_nang = get_object_or_404(dm_chucnang, id_dm_cn = id_dm_cn)
        list_chuc_nang_select = nhom_chucnang.objects.filter(id = edit_chuc_nang.id_chuc_nang_id)
        try:
            show_overlay = True
            if request.POST.get('action') == 'edit_chuc_nang':
                id_dm_cn = request.POST.get('id_dm_cn')
                name_dm_cn = request.POST.get('name_dm_cn').strip()
                id_chuc_nang = request.POST.get('id_chuc_nang').strip()
                errors = {}
                if errors:
                    show_overlay = True
                else:
                    edit_chuc_nang.name_dm_cn = name_dm_cn
                    edit_chuc_nang.id_chuc_nang_id = id_chuc_nang
                    edit_chuc_nang.save()
                    messages.success(request,'Cập nhật dữ liệu thành công')
                    return redirect('create_nhom_ds_cn')
        except:
            messages.success(request,'Thông tin đã tồn tại')

    context ={
        'username':username,
        'list_nhom_cn':list_nhom_cn,
        'edit_nhom_cn':edit_nhom_cn,
        'show_overlay':show_overlay,
        'overlay_edit_nhom_cn':overlay_edit_nhom_cn,
        'list_chuc_nang':list_chuc_nang,
        'overlay_edit_chuc_nang':overlay_edit_chuc_nang,
        'edit_chuc_nang':edit_chuc_nang,
        'list_chuc_nang_select':list_chuc_nang_select
    }
    return render(request, 'expenses/create_nhom_ds_cn.html', context)

########### Tạo bảng cho phiếu pq
def create_new_table(doc, headers, data):
    # Tạo bảng với số cột bằng số tiêu đề và số hàng bằng số dòng dữ liệu + 1 (cho tiêu đề)
    table = doc.add_table(rows=len(data) + 1, cols=len(headers))
    table.style = 'Table Grid'  # Áp dụng kiểu bảng
    
    # Thêm tiêu đề vào hàng đầu tiên
    for col_idx, header in enumerate(headers):
        table.cell(0, col_idx).text = header
    
    # Thêm dữ liệu vào các hàng tiếp theo
    for row_idx, row_data in enumerate(data, start=1):
        for col_idx, cell_data in enumerate(row_data):
            table.cell(row_idx, col_idx).text = cell_data
    return table

def phan_quyen_tk_hq(request):
    username = request.session.get('username')
    filter_user = UserLogin.objects.select_related('phong_doi_id').filter(username = username)
    
    filter_nhom_cn = dm_chucnang.objects.select_related('id_chuc_nang').all()

    nhom_cns = nhom_chucnang.objects.all().prefetch_related('dm_chucnang').filter(ten_ung_dung = "Tờ khai hải quan")
    #Lấy dữ liệu user
    list_user = UserLogin.objects.select_related('phong_doi_id').all()
    
    group_data = []
    for i in nhom_cns:
        dm_cn = list(i.dm_chucnang.all())
        # print(dm_cn)
        chuc_nang = []

        for d in dm_cn:
            if i.id == d.id_chuc_nang_id:
                chuc_nang.append(d)

        group_data.append({
            'nhom_cn': i.id,
            'nhom_cn_name':i.name_chuc_nang,
            'vi_tri_cv':i.vi_tri_cv,
            'chuc_nang': chuc_nang
        })
    if request.method == 'POST' and request.POST.get('create') == 'create_pq_tk_hq':
        #Lấy mã phòng đội
        for i in list_user:
            ma_phong_doi = i.phong_doi_id.ma_phong_doi
            ten_phong_doi = i.phong_doi_id.ten_phong_doi
        #Lấy dữ liệu POST gửi về
        full_name = request.POST.get('full_name')
        name_pd = ma_phong_doi
        email = request.POST.get('email')
        phone = request.POST.get('phone')
        ten_ungdung = request.POST.get('ten_ungdung')

        permission_group = request.POST.getlist('permission_group_id')
        # print(permission_group)
        chuc_nang = request.POST.getlist('chuc_nang')
        # print(chuc_nang)
        select_dn = request.POST.get('select_dn')
        if select_dn == '1':
            name_select_dn = 'Cấp mới tài khoản'
        elif select_dn == '2':
            name_select_dn='Thay đổi quyền sử dụng'
        elif select_dn == '3':
            name_select_dn = 'Khôi phục tài khoản'
        elif select_dn == '4':
            name_select_dn = 'Khóa tài khoản tạm thời'
        else:
            name_select_dn = 'Khóa tài khoản vĩnh viễn'
        

        template_path = os.path.join(os.path.dirname(__file__), 'template_pq.docx')
        
        filler = create_pq.WordTemplateFiller(template_path)
        template_data = {
        '{{name_pd}}': name_pd,
        '{{fullname}}': full_name,
        '{{name_p}}': ten_phong_doi,
        '{{email}}': email,
        '{{phone}}':phone,
        '{{date}}': datetime.now().strftime("ngày %d tháng %m năm %Y"),
        '{{date_full}}': datetime.now().strftime('%d/%m/%Y'),
        }
    
        
        # Danh sách placeholder cần in đậm
        bold_placeholders = ['{{name_pd}}', '{{company}}']
        
        # Danh sách placeholder cần in nghiêng
        italic_placeholders = ['{{date}}']
        
        # Điền dữ liệu vào template với định dạng
        filler.fill_placeholders(template_data,bold_placeholders, italic_placeholders)
        
        #BẢNG 1
        # revenue_headers = ['STT', 'Tên viết tắt của ứng dụng', 'Loại đề nghị (*)', 'Lý do(Lý do tương ứng cho mỗi loại đề nghị)', 'Tên tài khoản đã được cấp (Chỉ khai cho trường hợp không phải là Cấp mới tài khoản)']
        pos_table1 = '{{table1}}'
        revenue_data = [
            [ten_ungdung, select_dn, name_select_dn, ''],

        ]
        filler.create_new_table(pos_table1,revenue_data)

        ################ DATA ###########################
        

        select_nhom_cn = nhom_chucnang.objects.all().prefetch_related('dm_chucnang').filter(ten_ung_dung = "Tờ khai hải quan", vi_tri_cv__in = permission_group)
        
        select_dm_cn = dm_chucnang.objects.select_related('id_chuc_nang').filter(name_dm_cn = chuc_nang)
        # select = [item.vi_tri_cv for item in select_nhom_cn]
        # select_dm_cn = [item.]
        # print(select_dm)
        # print(select)
        # # print(permission_group)
        # # print(chuc_nang)
        # data = []
        select_group = []
        for i in select_nhom_cn:
            select_dm_cn = list(i.dm_chucnang.all())

            data = []
            for d in select_dm_cn:
                if i.id == d.id_chuc_nang_id:
                    if d.name_dm_cn in chuc_nang:
                        data.append(d.name_dm_cn)
                    # result = filter(lambda x: x in chuc_nang, a)
                else:
                    print("No")
            # dm = list(i.dm_chucnang.filter())
            # result = filter(lambda x: x in chuc_nang, data.name_dm_cn)
            # print(result)
            select_group.append({
            'nhom_cns': i.id,
            'vi_tri_cvs':i.vi_tri_cv,
            'chuc_nangs': data
            })
        pos_table2 = '{{table2}}'
        revenue_data2 = [
            [ten_ungdung, item['vi_tri_cvs'],item['chuc_nangs']] for item in select_group
        ]

        #BẢNG 2
        # print(select_group['vi_tri_cvs'])
        
        
        filler.create_new_table(pos_table2,revenue_data2)

        # output_word = "output_document.docx"
        # filler.save_as_word(output_word)
        output_pdf = "output_document.pdf"
        filler.save_as_pdf(output_pdf)
         # SAVE AS CSDL
        for i in filter_user:
            user_id = i.user_id
        now = datetime.now()
        date_str = now.strftime("%Y%m%d")  # 20240910
        timestamp = int(now.timestamp())


        title_phieu_pq = request.POST['ten_ungdung']

        pdf_file_name = f'phieu_phan_quyen_{user_id}_{date_str}{timestamp}.pdf'
        pdf_file_path = os.path.join(settings.MEDIA_ROOT, 'file_phan_quyen', pdf_file_name)
       
        filler.save_as_pdf(output_pdf)
        
        print(user_id)
        with open(output_pdf, 'rb') as f:
            phieu_phan_quyen.objects.create(
                title_phieu_pq=title_phieu_pq,
                user_id_id=user_id,
                file_content=ContentFile(f.read(), name=pdf_file_name)
            )
        # phieu_phan_quyen.objects.create(title_phieu_pq = title_phieu_pq, user_id_id = user_id, file_content = file_content)
        os.remove(output_pdf)
    context ={
        'username': username,
        'filter_user':filter_user,
        'filter_nhom_cn':filter_nhom_cn,
        'group_data':group_data
    }
    return render(request, 'PhieuPQ/phan_quyen_tk_hq.html', context)
    
def show_data(request):
    
    show_data_select = request.GET.get("data")
    list_phong_doi = phong_doi.objects.all()
    list_user = UserLogin.objects.select_related('phong_doi_id').all()
    data_user = [
        {
            'id': user.user_id,
            'username':user.username,
            'email':user.email,
            'full_name':user.full_name,
            'created_at':user.created_at.isoformat(),
            'create_by': user.create_by,
            'phong_doi':user.phong_doi_id.ten_phong_doi,
        } for user in list_user
    ]
    
    ################### DELETE USER #####################
    get_id = request.POST.get('select_user')
    
    if request.method == 'POST' and get_id:
        if get_id:
            UserLogin.objects.filter(user_id = get_id).delete()
            messages.success(request, 'Xóa thành công ')
            return redirect('create_pd_role')
        else:
            messages.success(request, 'Vui lòng chọn dữ liệu để xóa ')
            return redirect('create_pd_role')
        
    ################# EDIT USER #####################
    #EDIT USER
    phong_doi_list = None
    show_overlay = False
    edit_user = None
    referer_url = request.META.get('HTTP_REFERER')
    overlay_edit_user = request.GET.get('edit_user') 
    if overlay_edit_user:
        user_id = overlay_edit_user
        edit_user = get_object_or_404(UserLogin, user_id = user_id)
        phong_doi_list = phong_doi.objects.filter(phong_doi_id = edit_user.phong_doi_id_id)

        try:
            show_overlay = True
            if request.POST.get('action') == 'edit_user':
                edit_user = get_object_or_404(UserLogin, user_id = user_id)
                user_id = request.POST.get('user_id')
                # Validate and update manually
                username = request.POST.get('username', '').strip()
                password_hash = request.POST.get('password_hash', '').strip()
                full_name = request.POST.get('full_name', '').strip()
                email = request.POST.get('email','').strip()
                phone = request.POST.get('phone','').strip()
                phong_doi_id = request.POST.get('phong_doi_id','').strip()
                ma_chuc_vu = request.POST.get('ma_chuc_vu', '').strip()
                
                errors = {}
                if errors:
                    show_overlay = True
                else:
                # Update phong doi
                    edit_user.username = username
                    edit_user.password_hash = password_hash
                    edit_user.full_name = full_name
                    edit_user.email = email
                    edit_user.phone = phone
                    edit_user.phong_doi_id_id = phong_doi_id
                    edit_user.ma_chuc_vu = ma_chuc_vu
                    edit_user.save()
                    messages.success(request,'Cập nhật dữ liệu thành công')
                    return HttpResponseRedirect(referer_url)
        except:
            messages.error(request, 'Không tìm thấy thông tin')
            return HttpResponseRedirect(referer_url)
        
    context = {
        'show_data_select':show_data_select,
        'list_phong_doi': list_phong_doi,
        'data_user':data_user,
        'show_overlay': show_overlay,
        'overlay_edit_user':overlay_edit_user,
        'edit_user': edit_user,
        'phong_doi_list':phong_doi_list
        # 'list_user':list_user.to_dict()
    }
    
    return render(request, 'expenses/show_data_view.html',context)

def show_infor_user(request):
    username = request.session.get('username')
    list_user = UserLogin.objects.select_related('phong_doi_id').filter(username=username)
    test = phieu_phan_quyen.objects.all()
    for t in test:
        ts = t.file_content
    for i in list_user:
        infor= i
    context = {
        'username': username,
        'info_user': infor,
        'ts':ts
    }
    return render(request,'expenses/show_infor_user.html',context)

def show_phieu_pq(request):
    username = request.session.get('username')
    
    list_phieu_pq = phieu_phan_quyen.objects.select_related('user_id').all()

    if request.GET.get('action') == 'signed':
        filter_user = get_object_or_404(UserLogin, username=username)
        name = filter_user.full_name
        id_phieu_pq = request.GET.get('id')
        phieu_pq = get_object_or_404(phieu_phan_quyen, id_phieu_pq=id_phieu_pq)
        pdf_path = phieu_pq.file_content.path  # Hoặc lấy từ model/form
        
        if not phieu_pq.file_content:
            return HttpResponse("Không có file PDF trong bản ghi!", status=400)

        if not os.path.exists(pdf_path):
            return HttpResponse(f"File PDF không tồn tại tại: {pdf_path}", status=404)
        
        if not filter_user.image:
            return HttpResponse("Không có chữ ký trong hồ sơ!", status=400)
        
        signature_path = filter_user.image.path
        if not os.path.exists(signature_path):
            return HttpResponse(f"File chữ ký không tồn tại tại: {signature_path}", status=400)
        
        try:
        # Mở PDF
            doc = fitz.open(pdf_path)
            page = doc[-1]  # Trang đầu tiên
            # rect = fitz.Rect(400, 700, 500, 750)  # Tọa độ chữ ký
            
            text_to_find = "(Ký, ghi rõ họ tên)"
            text_instances = page.search_for(text_to_find)
            if text_instances:
                # Lấy tọa độ của dòng văn bản đầu tiên
                text_rect = text_instances[0]
                y0_text = text_rect.y1  # Y của dòng dưới cùng của văn bản
                signature_width = 100  # Chiều rộng chữ ký
                signature_height = 50  # Chiều cao chữ ký
                margin_below = 10     # Khoảng cách từ dòng văn bản đến chữ ký
                x0 = text_rect.x0     # Bắt đầu từ lề trái của dòng văn bản
                y0 = y0_text + margin_below
                x1 = x0 + signature_width
                y1 = y0 + signature_height
            else:
                # Fallback: Sử dụng tọa độ cố định (cần điều chỉnh dựa trên mẫu PDF)
                x0, y0, x1, y1 = 100, 700, 200, 750  # Ví dụ, thay bằng tọa độ thực tế
                signature_width = x1 - x0
                signature_height = y1 - y0
            
            rect = fitz.Rect(x0, y0, x1, y1)
            # Chèn hình ảnh chữ ký
            page.insert_image(rect, filename=signature_path)


            # Nạp font Times New Roman Bold từ file tùy chỉnh
            font_path = "/media/font/timesbd.ttf"  # Thay bằng đường dẫn thực tế đến file font
                    # Nạp font Times New Roman Bold từ file tùy chỉnh
            try:
                custom_font = fitz.Font(fontfile=font_path)
                has_vietnamese = all(custom_font.has_glyph(c) for c in username)
                if not has_vietnamese:
                    raise ValueError("Font không hỗ trợ tất cả ký tự tiếng Việt.")
            except Exception as e:
                # Fallback nếu font tùy chỉnh không hoạt động
                print(f"Error loading custom font: {e}, using Times-Roman as fallback")
                custom_font = fitz.Font("Times-Roman")  # Font mặc định làm dự phòng


            # Thêm dòng tên người dùng in đậm với font tùy chỉnh
            text_y0 = y1 + 5  # Khoảng cách 5 điểm dưới chữ ký
            text_rect = fitz.Rect(x0, text_y0, x1, text_y0 + 20)  # Chiều cao dòng văn bản ~20 điểm
            page.insert_text(
                (text_rect.x0, text_rect.y0),  # Vị trí bắt đầu
                username,                      # Nội dung: tên người dùng
                font=custom_font,              # Sử dụng font tùy chỉnh hoặc fallback
                fontsize=12,                   # Cỡ chữ
                rotate=0                       # Không xoay
            )
            
            signed_file_name = f"signed_{os.path.basename(pdf_path)}"

            if phieu_pq.file_signed:
                old_file_path = phieu_pq.file_signed.path
                if os.path.exists(old_file_path):
                    try:
                        os.remove(old_file_path)
                    except Exception as e:
                        return HttpResponse(f"Lỗi khi xóa file cũ: {str(e)}", status=500)
        
            # Lưu PDF vào BytesIO
            output_pdf = BytesIO()
            doc.save(output_pdf)
            doc.close()
            
            # Trả file PDF về client
            output_pdf.seek(0)
            
            phieu_pq.file_signed.save(signed_file_name, ContentFile(output_pdf.read()))
            phieu_pq.save() 

            output_pdf.seek(0)
            # return FileResponse(output_pdf, content_type='application/pdf', filename='phieu_phan_quyen_signed.pdf')
        
        except Exception as e:
            return HttpResponse(f"Lỗi khi xử lý PDF: {str(e)}", status=500)
        # input_pdf = BytesIO(pdf_path.read())
        # # print(phieu_pq)
        # if filter_user.image:
        #     # return HttpResponse("Không có chữ ký!", status=400)
        
        #     signature_path = filter_user.image.path
        #     # with open(signature_path, 'rb') as sig_file:
        #     #     signature_data = sig_file.read()

            
        #     # output_path = 'path/to/output_signed.pdf'

        #     # doc = fitz.open(pdf_path)
        #     # page = doc[0]
        #     doc = fitz.open(stream=input_pdf.read(), filetype="pdf")
        #     page = doc[0]
        #     rect = fitz.Rect(400, 700, 500, 750)
        #     page.insert_image(rect, filename=signature_path)
            
        #     output_pdf = BytesIO()
        #     doc.save(output_pdf)
        #     doc.close()
            
        #     output_pdf.seek(0)
        #     return FileResponse(output_pdf, content_type='application/pdf', filename='signed.pdf')

        data = {"message": "Ký thành công"}
        return JsonResponse(data)
    
    data_phieu_pq = [
        {
            'id': phieu_pq.id_phieu_pq,
            'title_phieu_pq':phieu_pq.title_phieu_pq,
            # 'phong_doi':phieu_pq.phong_doi,
            'create_at':phieu_pq.create_at.isoformat(),
            'create_by':phieu_pq.user_id.username,
            'status':phieu_pq.status,
            'file_content': phieu_pq.file_content.url,
        } for phieu_pq in list_phieu_pq
    ]


    context = {
        'username': username,
        'data_phieu_pq':data_phieu_pq

    }
    return render(request,'expenses/show_phieu_pq.html',context)

def sider_bar(request):
    menu_items = None
    return {'sidebar_items': menu_items}

