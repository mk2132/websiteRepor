from django.db import models
import hashlib
import secrets
from django.utils.timezone import now


# Create your models here.

class phong_doi(models.Model):
    phong_doi_id = models.BigAutoField(primary_key=True)
    ma_phong_doi = models.CharField(max_length=100, null=False)
    ten_phong_doi = models.CharField(max_length = 200, null=False)

    class Meta:
        db_table = "phong_doi"
        indexes = [
            models.Index(fields=['ma_phong_doi'], name='idx_ma_phong_doi')
        ]

####################### CSDL USER LOGIN ################################
class UserLogin(models.Model):
    user_id = models.BigAutoField(primary_key=True, null= False)
    username = models.CharField(max_length=50, unique=True, null=False)
    email = models.CharField(max_length=100, unique=True,null=False)
    password_hash = models.CharField(max_length=255, null=False)
    full_name = models.CharField(max_length=100)
    phone = models.CharField(max_length=10)
    created_at = models.DateField(auto_now_add=True)
    create_by = models.CharField(max_length=50)
    phong_doi_id = models.BigIntegerField( unique=False)
    is_active = models.BooleanField(default=True)
    ma_chuc_vu = models.BigIntegerField(null= True)
    image = models.ImageField(upload_to='img/', null=True)

    phong_doi_id = models.ForeignKey(phong_doi, on_delete=models.CASCADE)

    class Meta:
        db_table = 'UserLogin'
        indexes = [
            models.Index(fields=['email'], name='idx_email'),
            models.Index(fields=['username'], name='idx_username'),
            
        ]
    
    def set_passwword(self, raw_password):
        self.salt = secrets.token_hex(16)
        self.password_hash = hashlib.sha256(
            (raw_password + self.salt).encode('utf-8')
        ).hexdigest

    def check_password(self,raw_password):
        return self.password_hash == hashlib.sha256(
            (raw_password + self.salt).encode('utf-8')
        ).hexdigest


##################################### CSDL QUYỀN ##########################
class Roles(models.Model):
    role_id = models.BigAutoField(primary_key=True),
    name_role = models.CharField(max_length=50, unique=True, null = False)
    display_name_role = models.CharField(max_length=100, null=False)
    is_active = models.BooleanField(default=True)
    create_at = models.DateField(auto_now_add=True)
    user_id = models.BigIntegerField()
    user_id = models.ForeignKey(UserLogin, on_delete=models.CASCADE)

    class Meta:
        db_table = "roles"
        indexes = [
            models.Index(fields=["name_role"], name="idx_name_role"),
            models.Index(fields=['is_active'], name="idx_active")
        ]
class permission_group(models.Model):
    permission_group_id = models.BigAutoField(primary_key=True)
    permission_group_name = models.CharField(max_length=50)
    permission_group_display_name = models.CharField(max_length=100)
    create_at = models.DateField(auto_now_add=True)
    
    class Meta:
        db_table = "permission_group"
        indexes = [
            models.Index(fields = ["permission_group_name"], name = "permission_group_name")
        ]
    

class permissions(models.Model):
    permission_id = models.BigAutoField(primary_key=True),
    name_permission = models.CharField(max_length=100, null=False)
    display_name_permission = models.CharField(max_length=100, null=True)
    resource = models.CharField(max_length=100, null=False) #Tài nguyên (phan quyen, quan ly nguoi dung (user)...)
    action = models.CharField(max_length=100, null=False)
    create_at = models.DateField(auto_now_add=True)
    update_at = models.DateField(auto_now=True)
    user_id = models.BigIntegerField()
    user_id = models.ForeignKey(UserLogin, on_delete=models.CASCADE)
    permission_group_id = models.BigIntegerField(null=False)
    permission_group_id = models.ForeignKey(permission_group, on_delete = models.CASCADE, related_name='permissions')
    
    class Meta:
        db_table = "permissions"
        indexes = [
            models.Index(fields=["name_permission"], name="idx_name_permission"),
            models.Index(fields=["resource"], name="idx_resource"),
            models.Index(fields=["action"], name="idx_action"),
            models.Index(fields=["resource", "action"], name="idx_resource_action")
        ]
    



######### Bảng User_Roles - Liên kết User và Role (Many-to-Many) ########
class user_roles(models.Model):
    user_role_id = models.BigAutoField(primary_key=True)
    user_id = models.BigIntegerField(null=False)
    role_id = models.BigIntegerField(null=False)
    assigned_at = models.DateField(auto_now_add=True)
    expires_at = models.DateField(null=True)
    is_active = models.BooleanField(default=True)
    user_id = models.ForeignKey(UserLogin, on_delete= models.CASCADE, related_name='user_roles_id')
    role_id = models.ForeignKey(Roles, on_delete= models.CASCADE)

    class Meta:
        db_table = "user_roles"

        indexes = [
            models.Index(fields=['user_id'], name="idx_user_id"),
            models.Index(fields=['role_id'], name='idx_user_role_id'),
        ]
        #unique_together = [['user_id, role_id']]
######## Bảng Role_Permissions - Liên kết Role và Permission (Many-to-Many)#
class role_permissions(models.Model):
    role_permission_id = models.BigAutoField(primary_key=True)
    role_id = models.BigIntegerField(null=False)
    permission_id = models.BigIntegerField(null=False)
    role_id = models.ForeignKey(Roles, on_delete= models.CASCADE)
    permission_id = models.ForeignKey(permissions, on_delete= models.CASCADE)
    
    class Meta:
        db_table = "role_permissions"

        indexes = [
            models.Index(fields=['permission_id'], name="idx_permission_id"),
            models.Index(fields=["role_id"], name="idx_role_permissions_id"),
        ]
        #unique_together = [['role_id, permission_id']]

### Bảng User_Permissions - Quyền trực tiếp của User (tùy chọn) #######

class user_permissions(models.Model):
    user_permissions_id = models.BigAutoField(primary_key=True)
    user_id = models.BigIntegerField(null=False)
    permission_id = models.BigIntegerField(null=False)
    permission_type = models.CharField(
        max_length=5,
        choices=[('GRANT', 'Grant'), ('DENY', 'Deny')],
        default='GRANT'
    )
    granted_at = models.DateField(auto_now_add=True)
    granted_by = models.BigIntegerField()
    is_active = models.BooleanField(default=True)
    user_id = models.ForeignKey(UserLogin, on_delete= models.CASCADE,related_name='user_permission_id')
    permission_id = models.ForeignKey(permissions, on_delete= models.CASCADE)
    granted_by = models.ForeignKey(UserLogin, on_delete=models.CASCADE, db_column="user_id",related_name='user_permission_granted')
    class Meta:
        db_table = "user_permissions"

        indexes = [
            models.Index(fields=['permission_id'], name="idx_permission_user_id"),
            models.Index(fields=['user_id'], name='idx_user_permission_id'),
        ]
        #unique_together = [['user_id, permission_id']]
    

class role_group_permission(models.Model):
    id = models.BigAutoField(primary_key=True)
    role_id = models.BigIntegerField(null=True)
    permission_group_id = models.BigIntegerField(null=True)
    permission_id = models.BigIntegerField(null=True)
    create_at = models.DateField(auto_now_add=True)
    role_id = models.ForeignKey(Roles, on_delete= models.CASCADE, related_name="roles")
    permission_group_id = models.ForeignKey(permission_group, on_delete= models.CASCADE, related_name="permission_group")
    permission_id = models.ForeignKey(permissions, on_delete= models.CASCADE, related_name="permissions")
    is_active = models.BooleanField(default=False)
    class Meta:
        db_table = "role_group_permission"

        indexes = [
            models.Index(fields=['permission_id'], name="idx_permission_rgp_id"),
            models.Index(fields=['role_id'], name='idx_role_rgp_id'),
            models.Index(fields=['permission_group_id'], name='idx_permission_group_rgp_id'),
        ]

class nhom_chucnang(models.Model):
    id_chuc_nang = models.BigAutoField(primary_key=True),
    name_chuc_nang = models.CharField(max_length=100, null=True)
    create_at = models.DateField(auto_now_add=True)
    vi_tri_cv = models.CharField(max_length=100, null=True)
    ten_ung_dung = models.CharField(max_length=100, null=True)
    class Meta:
        db_table = "nhom_chucnang"

class dm_chucnang(models.Model):
    id_dm_cn = models.BigAutoField(primary_key=True)
    name_dm_cn = models.CharField(max_length=100, null=False)
    id_chuc_nang = models.BigAutoField(null=True)
    id_chuc_nang =models.ForeignKey(nhom_chucnang, on_delete= models.CASCADE, related_name="dm_chucnang")

    class Meta:
        db_table = "dm_chucnang"

class phieu_phan_quyen(models.Model):
    STATUS_CHOICES = (
        (0, 'Chưa chuyển xử lý'),
        (1, 'Trình ký'),
        (2, 'Chuyển phân quyền'),
        (3, 'Đã xử lý xong'),
    )
    id_phieu_pq = models.BigAutoField(primary_key=True)
    title_phieu_pq = models.CharField(max_length=100)
    create_at = models.DateField(auto_now_add=True)
    user_id = models.BigIntegerField()
    user_id = models.ForeignKey(UserLogin, on_delete=models.CASCADE)
    status = models.IntegerField(choices=STATUS_CHOICES, default=0)
    file_content = models.FileField(upload_to='file_phan_quyen/', null=True)
    phong_doi = models.CharField(max_length=100, null=True)
    file_signed = models.FileField(upload_to='file_da_ky/', null=True)
    class Meta:
        db_table = "phieu_phan_quyen"
    