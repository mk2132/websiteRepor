from django.urls import path
from . import views
from django.conf.urls.static import static
from django.conf import settings

urlpatterns = [
    path('',views.login, name="login"),
    path('logout/', views.logout, name='logout'),
    path('admin/', views.admin_view, name = 'admin'),
    path('home/', views.home_view,name = "home"),
    path('create_pd_role/', views.create_role_pd_view, name="create_pd_role"),
    path('role_permission/', views.role_permission, name = "role_permission"),
    path('phan_quyen_permission/', views.phan_quyen_permission, name = "phan_quyen_permission"),
    path('phan_quyen_user/', views.phan_quyen_user, name="phan_quyen_user"),
    path('add_user_role/', views.add_user_role, name = "add_user_role" ),
    path('create_nhom_ds_cn/',views.create_nhom_ds_cn, name="create_nhom_ds_cn"),
    path('phan_quyen_tk_hq/', views.phan_quyen_tk_hq,name="phan_quyen_tk_hq"),
    path('show_data/', views.show_data, name="show_data"),
    path('show_infor_user/', views.show_infor_user, name="show_infor_user"),
    path('show_phieu_pq', views.show_phieu_pq, name = "show_phieu_pq")
]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)